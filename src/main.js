import './style.css'
import { phone } from './phone.js'
import { watch } from './viewer.js'
import qrcode from 'qrcode-generator'

const app = document.getElementById('app')
// ID vai no fragmento (#), que o navegador não envia ao servidor do site
const [mode, hashId] = location.hash.slice(1).split('=')
addEventListener('hashchange', () => location.reload())

// 128 bits aleatórios; quem tem o ID vê a câmera
const isId = (v) => /^gvc-[0-9a-f]{32}$/.test(v ?? '')
const newId = () => 'gvc-' + Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('')

if (!window.RTCPeerConnection) {
  app.textContent = 'Este navegador não suporta WebRTC.'
} else if (mode === 'cam' || mode === 'obs') {
  if (!isId(hashId)) app.textContent = 'Link inválido. Escaneie o QR code de novo.'
  else if (mode === 'cam') phone(app, hashId)
  else obs(hashId)
} else {
  desktop()
}

function obs(id) {
  document.body.className = 'bg-transparent text-neutral-100'
  app.innerHTML = `
    <video class="fixed inset-0 h-full w-full object-contain" autoplay muted playsinline></video>
    <p role="status" class="fixed bottom-2 left-2 rounded bg-black/70 px-2 py-1 text-sm empty:hidden"></p>`
  watch(id, app.querySelector('video'), (msg) => (app.querySelector('p').textContent = msg))
}

function desktop() {
  let id = localStorage.getItem('gaveta-cam-id')
  if (!isId(id)) localStorage.setItem('gaveta-cam-id', (id = newId()))

  // No dev o QR aponta pro IP da rede (não localhost) e o OBS usa o HTTP local
  const camBase = import.meta.env.DEV ? `https://${__LAN_IP__}:${__PORT__}/` : location.origin + location.pathname
  const obsBase = import.meta.env.DEV ? `http://127.0.0.1:${__PORT__ + 1}/` : location.origin + location.pathname
  const camUrl = `${camBase}#cam=${id}`
  const obsUrl = `${obsBase}#obs=${id}`

  const qr = qrcode(0, 'M')
  qr.addData(camUrl)
  qr.make()

  app.innerHTML = `
    <main class="mx-auto flex max-w-5xl flex-col gap-4 p-4">
      <h1 class="text-xl font-semibold">gaveta-cam</h1>
      <p role="status" class="text-amber-300 empty:hidden"></p>
      <div class="grid gap-4 md:grid-cols-[16rem_1fr]">
        <section class="flex flex-col gap-2">
          <p>Escaneie com o celular, na mesma rede:</p>
          <div id="qr" class="rounded bg-white p-2" role="img" aria-label="QR code para abrir a câmera no celular"></div>
          <a id="cam" class="text-xs break-all text-neutral-400 underline"></a>
        </section>
        <video class="aspect-video w-full rounded bg-neutral-900 object-contain" autoplay muted playsinline></video>
      </div>
      <label class="flex flex-col gap-1">Link para o OBS (Browser Source)
        <span class="flex gap-2">
          <input readonly class="min-w-0 flex-1 rounded bg-neutral-800 p-2 text-xs" />
          <button class="rounded bg-neutral-100 px-3 text-black">Copiar</button>
        </span>
      </label>
      <p class="text-sm text-neutral-400">Quem tiver qualquer um desses links vê a sua câmera. Não compartilhe nem mostre na live.</p>
    </main>`

  const $ = (s) => app.querySelector(s)
  $('#qr').innerHTML = qr.createSvgTag({ scalable: true })
  $('#cam').href = $('#cam').textContent = camUrl
  $('input').value = obsUrl
  $('button').onclick = async () => {
    await navigator.clipboard.writeText(obsUrl)
    $('button').textContent = 'Copiado'
  }
  if (import.meta.env.DEV && !__LAN_IP__) {
    app.querySelector('main').prepend('Não achei o IP da rede. Conecte o PC ao Wi-Fi e reinicie, ou use LAN_IP=x.x.x.x npm run dev.')
  }
  watch(id, $('video'), (msg) => ($('[role=status]').textContent = msg))
}
