import { Peer } from 'peerjs'
import { peerError } from './errors.js'

const STALL_MS = 8000

async function framesDecoded(call) {
  const stats = await call?.peerConnection?.getStats()
  for (const s of stats?.values() ?? []) if (s.type === 'inbound-rtp' && s.kind === 'video') return s.framesDecoded
  return 0
}

// Um único critério de saúde: quadros chegando. Parou por STALL_MS, refaz tudo.
export function watch(id, video, onStatus) {
  let peer, call, frames, since, answered, error
  let failures = 0

  function connect() {
    peer?.destroy()
    call = null
    frames = 0
    answered = false
    error = ''
    since = Date.now()
    peer = new Peer()
    peer.on('open', () => peer.connect(id))
    peer.on('call', (c) => {
      call = c
      answered = true
      c.on('stream', (stream) => {
        video.srcObject = stream
        video.play().catch(() => {})
      })
      c.answer()
    })
    peer.on('error', (err) => onStatus((error = peerError(err))))
  }

  async function check() {
    const now = await framesDecoded(call).catch(() => 0)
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
          ? 'Pareamento falhou: o celular respondeu, mas o vídeo não chega. Confira se a tela dele está acesa e se está na mesma rede.'
          : 'Esperando o celular. Abra a câmera pelo QR code.',
      )
    }
    setTimeout(check, 1000)
  }

  onStatus('Conectando…')
  connect()
  check()
}
