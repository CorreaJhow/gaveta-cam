import { Peer } from 'peerjs'
import { peerError } from './errors.js'
import { t } from './i18n.js'
import { applyView, parseView } from './view.js'

const STALL_MS = 8000

async function inbound(call) {
  const stats = await call?.peerConnection?.getStats()
  for (const s of stats?.values() ?? []) if (s.type === 'inbound-rtp' && s.kind === 'video') return s
  return null
}

// Um único critério de saúde: quadros chegando. Parou por STALL_MS, refaz tudo.
export function watch(id, video, onStatus, onStats, onView, onMic) {
  let peer, conn, call, frames, since, answered
  let failures = 0
  // o som só vale enquanto o celular diz que o microfone está ligado
  let micOn, micStream
  const hear = () => onMic?.(micOn ? micStream : null)
  const show = (view) => {
    applyView(video, view)
    onView?.(view)
  }
  show(parseView())

  function connect() {
    peer?.destroy()
    call = null
    video.srcObject = null // sem o celular, o último quadro não pode ficar congelado na chamada
    frames = 0
    answered = false
    micOn = false
    micStream = null
    hear()
    since = Date.now()
    peer = new Peer()
    peer.on('open', () => {
      conn = peer.connect(id)
      conn.on('data', (msg) => {
        if (msg?.view) show(parseView(msg.view))
        if (typeof msg?.mic !== 'boolean') return
        micOn = msg.mic
        if (!micOn) micStream = null
        hear()
      })
    })
    peer.on('call', (c) => {
      // só o celular pareado pode mandar vídeo pra cá
      if (c.peer !== id) return c.close()
      if (c.metadata === 'mic') {
        c.on('stream', (stream) => {
          micStream = stream
          hear()
        })
        return c.answer()
      }
      call = c
      answered = true
      c.on('stream', (stream) => {
        video.srcObject = stream
        video.play().catch(() => {})
      })
      c.answer()
    })
    peer.on('error', (err) => onStatus(peerError(err)))
  }

  async function check() {
    const stats = await inbound(call).catch(() => null)
    const now = stats?.framesDecoded ?? 0
    onStats?.(now > frames ? { width: video.videoWidth, height: video.videoHeight, fps: Math.round(stats.framesPerSecond ?? 0) } : null)
    if (now > frames) {
      frames = now
      since = Date.now()
      failures = 0
      onStatus('')
    } else if (Date.now() - since > STALL_MS) {
      if (answered) failures++
      connect()
      onStatus(
        failures > 1
          ? t('Pareamento falhou: o celular respondeu, mas o vídeo não chega. Confira se a tela dele está acesa e se está na mesma rede.', 'Pairing failed: the phone answered but no video arrives. Check that its screen is on and both are on the same network.')
          : t('Esperando o celular. Abra a câmera pelo QR code.', 'Waiting for the phone. Open the camera with the QR code.'),
      )
    }
    setTimeout(check, 1000)
  }

  onStatus(t('Conectando…', 'Connecting…'))
  connect()
  check()

  return {
    // 'girar', 'espelhar', 'qualidade', 'camera' ou { ajuste }; sem celular conectado não faz nada
    send: (command) => conn?.open && conn.send(command),
    // Manda o celular desligar este ID; resolve false se ele não confirmar
    revoke: () =>
      new Promise((resolve) => {
        if (!conn?.open) return resolve(false)
        conn.on('data', (msg) => msg === 'revogado' && resolve(true))
        conn.send('revogar')
        setTimeout(resolve, 3000, false)
      }),
  }
}
