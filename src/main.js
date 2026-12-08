import './style.css'
import { phone } from './phone.js'
import { watch } from './viewer.js'
import { VIEW_BOX, VIEW_VIDEO } from './view.js'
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
    <div class="fixed! inset-0 ${VIEW_BOX}"><video class="${VIEW_VIDEO}" autoplay muted playsinline></video></div>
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
        <div class="flex min-w-0 flex-col gap-2">
          <div class="${VIEW_BOX} aspect-video w-full rounded bg-neutral-900"><video class="${VIEW_VIDEO}" autoplay muted playsinline></video></div>
          <div class="flex gap-2">
            <button id="rotate" class="rounded border border-neutral-600 px-3 py-2">Girar 90°</button>
            <button id="mirror" class="rounded border border-neutral-600 px-3 py-2">Espelhar</button>
          </div>
        </div>
      </div>
      <label class="flex flex-col gap-1">Link para o OBS (Browser Source)
        <span class="flex gap-2">
          <input readonly class="min-w-0 flex-1 rounded bg-neutral-800 p-2 text-xs" />
          <button id="copy" class="rounded bg-neutral-100 px-3 text-black">Copiar</button>
        </span>
      </label>
      <p class="text-sm text-neutral-400">Ou <a id="drag" class="text-neutral-100 underline">arraste este link para dentro do OBS</a>: a fonte já entra em 1280x720.</p>
      <p class="flex flex-wrap items-center gap-2 text-sm text-neutral-400">
        <button id="renew" class="rounded border border-neutral-600 px-3 py-2 text-neutral-100 disabled:opacity-40">Gerar novo link</button>
        O QR e o link do OBS mudam; os antigos deixam de valer.
      </p>
      <p class="text-sm text-neutral-400">Quem tiver qualquer um desses links vê a sua câmera. Não compartilhe nem mostre na live.</p>
    </main>`

  const $ = (s) => app.querySelector(s)
  $('#qr').innerHTML = qr.createSvgTag({ scalable: true })
  $('#cam').href = $('#cam').textContent = camUrl
  $('input').value = obsUrl
  // layer-*: o OBS lê da URL arrastada pra criar a fonte e tira antes de salvar
  $('#drag').href = `${obsBase}?layer-name=gaveta-cam&layer-width=1280&layer-height=720#obs=${id}`
  $('#drag').onclick = (e) => e.preventDefault()
  $('#copy').onclick = async () => {
    await navigator.clipboard.writeText(obsUrl)
    $('#copy').textContent = 'Copiado'
  }
  if (import.meta.env.DEV && !__LAN_IP__) {
    app.querySelector('main').prepend('Não achei o IP da rede. Conecte o PC ao Wi-Fi e reinicie, ou use LAN_IP=x.x.x.x npm run dev.')
  }
  const { send, revoke } = watch(id, $('video'), (msg) => ($('[role=status]').textContent = msg))

  $('#rotate').onclick = () => send('girar')
  $('#mirror').onclick = () => send('espelhar')

  // outra aba do PC trocou o link: acompanha
  addEventListener('storage', (e) => e.key === 'gaveta-cam-id' && location.reload())
  $('#renew').onclick = async () => {
    if (!confirm('Gerar um novo link? Você vai precisar escanear o QR de novo e colar o novo link no OBS.')) return
    $('#renew').disabled = true
    if (!(await revoke())) alert('O celular não confirmou o desligamento. Se a página antiga estiver aberta nele, feche.')
    localStorage.setItem('gaveta-cam-id', newId())
    location.reload()
  }
}
