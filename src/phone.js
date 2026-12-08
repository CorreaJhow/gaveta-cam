import { Peer } from 'peerjs'
import { peerError } from './errors.js'
import { VIEW_BOX, VIEW_VIDEO, applyView, parseView } from './view.js'

function cameraError(err) {
  if (err.name === 'NotAllowedError') return 'Permissão da câmera negada. Libere nas configurações do navegador para este site e toque em "Tentar de novo".'
  if (err.name === 'NotFoundError') return 'Nenhuma câmera encontrada.'
  if (err.name === 'NotReadableError') return 'A câmera está ocupada por outro app. Feche-o e tente de novo.'
  return `Não consegui abrir a câmera (${err.name}).`
}

// O celular é o dono do ID: cada visor (PC, OBS) conecta nele e recebe uma chamada
export function phone(app, id) {
  app.innerHTML = `
    <main class="flex h-dvh flex-col gap-2 p-3">
      <p role="status" class="text-center">Abrindo a câmera…</p>
      <p role="alert" class="rounded bg-red-900 p-2 text-sm empty:hidden"></p>
      <p id="wake" class="rounded bg-amber-900 p-2 text-sm empty:hidden"></p>
      <div class="${VIEW_BOX} min-h-0 flex-1"><video class="${VIEW_VIDEO}" autoplay muted playsinline></video></div>
      <div class="flex gap-2">
        <button id="rotate" class="flex-1 rounded border border-neutral-500 p-3 text-lg">Girar 90°</button>
        <button id="mirror" class="flex-1 rounded border border-neutral-500 p-3 text-lg aria-pressed:bg-neutral-600" aria-pressed="false">Espelhar</button>
      </div>
      <button id="flip" class="rounded bg-neutral-100 p-4 text-lg text-black disabled:opacity-40" disabled>Trocar câmera (frente/trás)</button>
      <button id="start" class="rounded bg-emerald-400 p-4 text-lg font-semibold text-black" hidden>Ligar câmera</button>
      <button id="retry" class="rounded bg-neutral-100 p-4 text-lg text-black" hidden>Tentar de novo</button>
    </main>`
  const $ = (s) => app.querySelector(s)
  const video = $('video')
  const status = (msg) => ($('[role=status]').textContent = msg)
  const alertBox = (msg) => ($('[role=alert]').textContent = msg)

  if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
    status('')
    alertBox('Sem HTTPS (ou navegador sem acesso à câmera). Abra o link https:// no Safari ou Chrome.')
    return
  }

  const revokedKey = `gaveta-cam-revogado-${id}`
  const showRevoked = () => {
    status('')
    alertBox('Este link foi substituído. Escaneie o QR code novo no PC.')
    video.srcObject = null
    app.querySelectorAll('button').forEach((b) => (b.hidden = true))
  }
  if (localStorage.getItem(revokedKey)) return showRevoked()

  let facing = 'environment'
  let stream, peer, busy, revoked
  const calls = new Set()
  const conns = new Set()

  let view = parseView(JSON.parse(localStorage.getItem('gaveta-cam-view')))
  const showView = () => {
    applyView(video, view)
    $('#mirror').ariaPressed = String(view.mirror)
  }
  function command(name) {
    if (name === 'girar') view = { ...view, rot: (view.rot + 90) % 360 }
    else if (name === 'espelhar') view = { ...view, mirror: !view.mirror }
    else return
    localStorage.setItem('gaveta-cam-view', JSON.stringify(view))
    showView()
    for (const conn of conns) if (conn.open) conn.send({ view })
  }
  showView()
  $('#rotate').onclick = () => command('girar')
  $('#mirror').onclick = () => command('espelhar')

  const showViewers = () => {
    if (!peer?.open) status('Conectando ao pareamento…')
    else status(calls.size ? `Transmitindo (${calls.size})` : 'Câmera pronta. Esperando o PC…')
  }

  async function startCamera() {
    if (busy || revoked) return
    busy = true
    $('#flip').disabled = true
    try {
      // iOS só abre outra câmera depois de soltar a atual
      stream?.getTracks().forEach((t) => t.stop())
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      })
      video.srcObject = stream
      const [track] = stream.getVideoTracks()
      track.onended = () => document.visibilityState === 'visible' && startCamera()
      for (const call of calls) await call.peerConnection?.getSenders()[0]?.replaceTrack(track)
      alertBox('')
      $('#retry').hidden = true
      $('#flip').disabled = false
      if (!peer) connect()
      showViewers()
    } catch (err) {
      status('')
      alertBox(cameraError(err))
      $('#retry').hidden = false
    }
    busy = false
  }

  function connect() {
    peer = new Peer(id)
    peer.on('open', () => {
      alertBox('')
      showViewers()
    })
    peer.on('connection', (conn) => {
      const call = peer.call(conn.peer, stream)
      const drop = () => {
        if (!calls.delete(call)) return
        call.close()
        showViewers()
      }
      calls.add(call)
      conn.on('close', drop)
      conns.add(conn)
      conn.on('close', () => conns.delete(conn))
      conn.on('open', () => conn.send({ view }))
      conn.on('data', (msg) => {
        if (msg !== 'revogar') return command(msg)
        revoked = true
        localStorage.setItem(revokedKey, '1')
        stream.getTracks().forEach((t) => t.stop())
        showRevoked()
        conn.send('revogado')
        setTimeout(() => peer.destroy(), 500) // dá tempo da confirmação sair
      })
      call.peerConnection.addEventListener('connectionstatechange', () => {
        if (['failed', 'closed'].includes(call.peerConnection?.connectionState ?? 'closed')) drop()
      })
      showViewers()
    })
    peer.on('disconnected', showViewers)
    // peer-unavailable aqui é só um visor que fechou antes da chamada
    peer.on('error', (err) => err.type !== 'peer-unavailable' && alertBox(peerError(err)))
  }

  setInterval(() => {
    if (!peer || revoked) return
    if (peer.destroyed) {
      calls.clear()
      connect()
    } else if (peer.disconnected) peer.reconnect()
  }, 3000)

  async function keepAwake() {
    const warn = (msg) => ($('#wake').textContent = msg)
    if (!navigator.wakeLock) return warn('Este navegador não mantém a tela acesa. Desative o bloqueio automático nos ajustes do celular.')
    try {
      await navigator.wakeLock.request('screen')
      warn('')
    } catch {
      warn('Não consegui manter a tela acesa (economia de bateria?). Desative o bloqueio automático.')
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return
    keepAwake()
    const track = stream?.getVideoTracks()[0]
    if (track && (track.readyState === 'ended' || track.muted)) startCamera()
    else video.play().catch(() => {})
  })
  // Libera o ID no broker na hora, pra recarregar a página reconectar rápido
  addEventListener('pagehide', () => peer?.destroy())
  addEventListener('pageshow', (e) => e.persisted && location.reload())

  $('#flip').onclick = () => {
    facing = facing === 'environment' ? 'user' : 'environment'
    startCamera()
  }
  $('#retry').onclick = startCamera

  keepAwake()

  // Link inédito neste celular só transmite depois de um toque: um link #cam= mandado
  // por outra pessoa não pode ligar a câmera sozinho. O mesmo link reconecta direto.
  const approvedKey = `gaveta-cam-ok-${id}`
  if (localStorage.getItem(approvedKey)) return startCamera()
  status('Quem gerou este link vai ver a sua câmera. Só ligue se foi você que escaneou o QR no seu PC.')
  $('#start').hidden = false
  $('#start').onclick = () => {
    localStorage.setItem(approvedKey, '1')
    $('#start').hidden = true
    status('Abrindo a câmera…')
    startCamera()
  }
}
