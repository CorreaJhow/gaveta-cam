import { Peer } from 'peerjs'
import { peerError } from './errors.js'
import { otherLanguage, switchLanguage, t } from './i18n.js'
import { themeButton } from './theme.js'
import { IMAGE_DEFAULTS, VIEW_BOX, VIEW_VIDEO, applyView, parseView } from './view.js'

function cameraError(err) {
  if (err.name === 'NotAllowedError') return t('Permissão da câmera negada. Libere nas configurações do navegador para este site e toque em "Tentar de novo".', 'Camera permission denied. Allow it in the browser settings for this site and tap "Try again".')
  if (err.name === 'NotFoundError') return t('Nenhuma câmera encontrada.', 'No camera found.')
  if (err.name === 'NotReadableError') return t('A câmera está ocupada por outro app. Feche-o e tente de novo.', 'The camera is in use by another app. Close it and try again.')
  return t(`Não consegui abrir a câmera (${err.name}).`, `Could not open the camera (${err.name}).`)
}

// O celular é o dono do ID: cada visor (PC, OBS) conecta nele e recebe uma chamada
export function phone(app, id) {
  app.innerHTML = `
    <main class="flex h-dvh flex-col gap-2 p-3 deitado:grid deitado:grid-cols-[1fr_18rem] deitado:grid-rows-[auto_minmax(0,1fr)]">
      <div class="flex flex-col gap-2 deitado:col-start-2">
      <p role="status" class="text-center text-lg">${t('Abrindo a câmera…', 'Opening the camera…')}</p>
      <p role="alert" class="rounded bg-red-900 p-2 text-sm text-white empty:hidden"></p>
      <p id="paused" class="rounded bg-amber-900 p-2 text-center font-semibold text-white empty:hidden"></p>
      <p id="miclive" class="rounded bg-red-700 p-2 text-center font-semibold text-white empty:hidden"></p>
      <p id="wake" class="rounded bg-amber-900 p-2 text-sm text-white empty:hidden"></p>
      </div>
      <div class="${VIEW_BOX} min-h-0 flex-1 rounded-2xl bg-ink deitado:col-start-1 deitado:row-span-2 deitado:row-start-1"><video class="${VIEW_VIDEO}" autoplay muted playsinline></video></div>
      <div class="flex flex-col gap-2 deitado:col-start-2 deitado:min-h-0 deitado:overflow-y-auto">
      <div id="controls" class="flex flex-col gap-2" hidden>
      <div class="flex gap-2">
        <button id="rotate" class="flex-1 rounded-xl border-2 border-line bg-surface p-3 text-lg">${t('Girar 90°', 'Rotate 90°')}</button>
        <button id="mirror" class="flex-1 rounded-xl border-2 border-line bg-surface p-3 text-lg aria-pressed:border-accent aria-pressed:bg-soft" aria-pressed="false">${t('Espelhar', 'Mirror')}</button>
      </div>
      <div class="flex gap-2">
        <button id="pause" class="flex-1 rounded-xl border-2 border-line bg-surface p-3 text-lg aria-pressed:border-accent aria-pressed:bg-soft" aria-pressed="false">${t('Pausar', 'Pause')}</button>
        <button id="dim" class="flex-1 rounded-xl border-2 border-line bg-surface p-3 text-lg">${t('Tela escura', 'Dark screen')}</button>
      </div>
      <button id="mic" class="rounded-xl border-2 border-line bg-surface p-3 text-lg aria-pressed:border-accent aria-pressed:bg-soft disabled:opacity-40" aria-pressed="false">${t('Ligar microfone', 'Turn microphone on')}</button>
      <button id="flip" class="rounded-xl bg-btn p-4 text-lg font-semibold text-btn-fg disabled:opacity-40" disabled>${t('Trocar câmera (frente/trás)', 'Switch camera (front/back)')}</button>
      </div>
      <button id="start" class="rounded-xl bg-btn p-7 text-2xl font-black text-btn-fg" hidden>${t('Ligar câmera', 'Start camera')}</button>
      <button id="retry" class="rounded-xl bg-btn p-4 text-lg font-semibold text-btn-fg" hidden>${t('Tentar de novo', 'Try again')}</button>
      <p id="save" class="text-center text-xs text-muted" hidden>${t('Para voltar sem QR code: botão Compartilhar → "Adicionar à Tela de Início".', 'To come back without the QR code: Share button → "Add to Home Screen".')}</p>
      <div class="flex justify-center gap-5 text-xs text-muted">${themeButton()}<a id="lang" href="" class="underline">${otherLanguage}</a></div>
      </div>
      <button id="dark" class="fixed inset-0 z-10 bg-black p-6 text-center text-neutral-500" hidden></button>
    </main>`
  const $ = (s) => app.querySelector(s)
  const video = $('video')
  const status = (msg) => ($('[role=status]').textContent = msg)
  // um aviso não pode ficar escondido atrás da tela escura
  const alertBox = (msg) => {
    $('[role=alert]').textContent = msg
    if (msg) $('#dark').hidden = true
  }
  $('#lang').onclick = (e) => {
    e.preventDefault()
    switchLanguage()
  }

  if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
    status('')
    alertBox(t('Sem HTTPS (ou navegador sem acesso à câmera). Abra o link https:// no Safari ou Chrome.', 'No HTTPS (or this browser cannot use the camera). Open the https:// link in Safari or Chrome.'))
    return
  }

  $('#save').hidden = !/iPhone|iPad/.test(navigator.userAgent)

  const revokedKey = `gaveta-cam-revogado-${id}`
  const showRevoked = () => {
    status('')
    alertBox(t('Este link foi substituído. Escaneie o QR code novo no PC.', 'This link was replaced. Scan the new QR code on the PC.'))
    video.srcObject = null
    app.querySelectorAll('button').forEach((b) => (b.hidden = true))
    $('#controls').hidden = true
    $('#paused').textContent = ''
  }
  if (localStorage.getItem(revokedKey)) return showRevoked()

  let stream, mic, peer, busy, revoked
  let baseZoom = 1
  const calls = new Set()
  const conns = new Set()

  let view = parseView()
  try {
    view = parseView(JSON.parse(localStorage.getItem('gaveta-cam-view')))
  } catch {} // valor estragado: fica o padrão
  let shown = view // o que os visores recebem (com o zoom que sobrou pra eles)
  let queue = Promise.resolve()

  // Centralizado, usa o zoom da lente quando o navegador expõe (não perde nitidez).
  // Pra mover o enquadramento, o zoom precisa ser digital.
  async function frame() {
    const track = stream?.getVideoTracks()[0]
    const range = track?.getCapabilities?.().zoom
    let digital = view.zoom
    if (range) {
      const lens = Math.min(range.max, Math.max(range.min, view.x || view.y ? baseZoom : baseZoom * view.zoom))
      try {
        await track.applyConstraints({ advanced: [{ zoom: lens }] })
        digital = Math.max(1, (view.zoom * baseZoom) / lens)
      } catch {} // recusou: fica tudo digital
    }
    shown = { ...view, digital }
    applyView(video, shown)
    applyPause()
    $('#pause').ariaPressed = String(view.paused)
    $('#pause').textContent = view.paused ? t('Retomar', 'Resume') : t('Pausar', 'Pause')
    $('#paused').textContent = view.paused ? t('Pausado: o PC vê uma tela preta, sem som.', 'Paused: the PC gets a black picture and no sound.') : ''
    $('#mirror').ariaPressed = String(view.mirror)
    for (const conn of conns) if (conn.open) conn.send({ view: shown })
  }
  // uma falha não pode travar a fila pros próximos ajustes
  // faixa desligada manda preto (ou silêncio): nada sai do aparelho e a chamada continua de pé
  function applyPause() {
    for (const track of [...(stream?.getTracks() ?? []), ...(mic?.getTracks() ?? [])]) track.enabled = !view.paused
  }
  const showView = () => (queue = queue.then(frame).catch(console.error))

  const cameraKey = () => `${view.front} ${view.hd}` // mudou: reabre a câmera
  function command(msg) {
    const before = cameraKey()
    if (msg === 'girar') view = { ...view, rot: (view.rot + 90) % 360 }
    else if (msg === 'espelhar') view = { ...view, mirror: !view.mirror }
    else if (msg === 'qualidade') view = { ...view, hd: !view.hd }
    else if (msg === 'camera') view = { ...view, front: !view.front }
    else if (msg === 'pausar') view = { ...view, paused: !view.paused }
    else if (msg === 'padrao') view = parseView({ ...view, ...IMAGE_DEFAULTS, digital: 1 })
    else if (msg?.ajuste) view = parseView({ ...view, ...msg.ajuste })
    else return
    localStorage.setItem('gaveta-cam-view', JSON.stringify(view))
    showView()
    if (cameraKey() !== before) startCamera()
  }
  showView()
  $('#rotate').onclick = () => command('girar')
  $('#mirror').onclick = () => command('espelhar')

  // Microfone: só liga pelo toque aqui no celular (quem só tem o link não liga) e não fica
  // salvo. Vai numa chamada separada, então o vídeo não muda.
  const micCalls = new Map()
  const callMic = (conn) => {
    if (!mic) return
    micCalls.set(conn, peer.call(conn.peer, mic, { metadata: 'mic' }))
    conn.send({ mic: true })
  }
  const dropMic = (conn) => {
    micCalls.get(conn)?.close()
    micCalls.delete(conn)
  }
  const showMic = () => {
    $('#mic').textContent = mic ? t('Desligar microfone', 'Turn microphone off') : t('Ligar microfone', 'Turn microphone on')
    $('#mic').ariaPressed = String(Boolean(mic))
    $('#miclive').textContent = mic ? t('Microfone ligado: o PC está recebendo o som.', 'Microphone on: the PC is receiving sound.') : ''
  }
  function stopMic() {
    mic?.getTracks().forEach((t) => t.stop())
    mic = null
    for (const conn of conns) {
      dropMic(conn)
      if (conn.open) conn.send({ mic: false })
    }
    showMic()
  }
  $('#mic').onclick = async () => {
    if (mic) return stopMic()
    $('#mic').disabled = true
    try {
      const opened = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (revoked) return opened.getTracks().forEach((t) => t.stop())
      mic = opened
      applyPause()
      mic.getAudioTracks()[0].onended = stopMic
      for (const conn of conns) if (conn.open) callMic(conn)
      alertBox('')
    } catch (err) {
      alertBox(t(`Não consegui abrir o microfone (${err.name}). O vídeo continua.`, `Could not open the microphone (${err.name}). Video keeps going.`))
    }
    $('#mic').disabled = false
    showMic()
  }

  const showViewers = () => {
    if (!peer?.open) status(t('Conectando ao pareamento…', 'Connecting to pairing…'))
    else status(calls.size ? t(`Transmitindo (${calls.size})`, `Streaming (${calls.size})`) : t('Câmera pronta. Esperando o PC…', 'Camera ready. Waiting for the PC…'))
  }

  async function startCamera() {
    if (busy || revoked) return
    busy = true
    $('#flip').disabled = true
    const opening = cameraKey()
    try {
      // iOS só abre outra câmera depois de soltar a atual
      stream?.getTracks().forEach((t) => t.stop())
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: view.front ? 'user' : 'environment', width: { ideal: view.hd ? 1920 : 1280 }, height: { ideal: view.hd ? 1080 : 720 } },
        audio: false,
      })
      // revogaram enquanto a câmera abria: ela não pode ficar ligada
      if (revoked) return stream.getTracks().forEach((t) => t.stop())
      applyPause() // antes de qualquer visor receber a faixa nova
      video.srcObject = stream
      const [track] = stream.getVideoTracks()
      baseZoom = track.getSettings().zoom ?? 1
      showView()
      track.onended = () => document.visibilityState === 'visible' && startCamera()
      // um visor que caiu no meio da troca não pode derrubar os outros
      for (const call of calls) await call.peerConnection?.getSenders()[0]?.replaceTrack(track).catch(() => {})
      alertBox('')
      $('#retry').hidden = true
      $('#flip').disabled = false
      $('#controls').hidden = false
      if (!peer) connect()
      showViewers()
    } catch (err) {
      if (revoked) return
      status('')
      alertBox(cameraError(err))
      $('#retry').hidden = false
      busy = false
      return
    }
    busy = false
    if (cameraKey() !== opening) startCamera() // pediram outra enquanto abria
  }

  // o padrão do WebRTC (uns 2,5 Mbps) borra o 720p; na rede local há banda de sobra
  async function sharpen(sender) {
    const params = sender.getParameters()
    if (!params.encodings?.length) return
    params.encodings[0].maxBitrate = 8_000_000
    params.degradationPreference = 'maintain-resolution'
    await sender.setParameters(params).catch(() => {}) // se o navegador recusar, fica o padrão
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
        dropMic(conn)
        conns.delete(conn)
        if (!calls.delete(call)) return
        call.close()
        showViewers()
      }
      calls.add(call)
      conn.on('close', drop)
      conns.add(conn)
      conn.on('open', () => {
        conn.send({ view: shown })
        callMic(conn)
      })
      conn.on('data', (msg) => {
        if (msg !== 'revogar') return command(msg)
        revoked = true
        localStorage.setItem(revokedKey, '1')
        stream.getTracks().forEach((t) => t.stop())
        stopMic()
        showRevoked()
        conn.send('revogado')
        setTimeout(() => peer.destroy(), 500) // dá tempo da confirmação sair
      })
      call.peerConnection.addEventListener('connectionstatechange', () => {
        if (call.peerConnection?.connectionState === 'connected') sharpen(call.peerConnection.getSenders()[0])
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
      conns.clear()
      micCalls.clear()
      connect()
    } else if (peer.disconnected) peer.reconnect()
  }, 3000)

  async function keepAwake() {
    const warn = (msg) => ($('#wake').textContent = msg)
    if (!navigator.wakeLock) return warn(t('Este navegador não mantém a tela acesa. Desative o bloqueio automático nos ajustes do celular.', 'This browser cannot keep the screen on. Turn off auto-lock in the phone settings.'))
    try {
      await navigator.wakeLock.request('screen')
      warn('')
    } catch {
      warn(t('Não consegui manter a tela acesa (economia de bateria?). Desative o bloqueio automático.', 'Could not keep the screen on (battery saver?). Turn off auto-lock.'))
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

  $('#flip').onclick = () => command('camera')
  $('#pause').onclick = () => command('pausar')
  $('#dim').onclick = () => {
    $('#dark').textContent = t('Transmitindo com a tela escura. Toque para voltar.', 'Streaming with a dark screen. Tap to go back.')
    $('#dark').hidden = false
  }
  $('#dark').onclick = () => ($('#dark').hidden = true)
  $('#retry').onclick = startCamera

  keepAwake()

  // A câmera só liga depois de um toque: um link #cam= mandado por outra pessoa não pode
  // ligá-la sozinho. A aprovação vale só nesta aba (sessionStorage): reload reconecta,
  // abrir o link de novo pede o toque outra vez.
  const approvedKey = `gaveta-cam-ok-${id}`
  if (sessionStorage.getItem(approvedKey)) return startCamera()
  status(t('Quem gerou este link vai ver a sua câmera. Só ligue se foi você que escaneou o QR no seu PC.', 'Whoever created this link will see your camera. Only start it if you scanned the QR from your own PC.'))
  $('#start').hidden = false
  $('#start').onclick = () => {
    sessionStorage.setItem(approvedKey, '1')
    $('#start').hidden = true
    status(t('Abrindo a câmera…', 'Opening the camera…'))
    startCamera()
  }
}
