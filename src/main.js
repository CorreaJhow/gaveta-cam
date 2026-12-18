import './style.css'
import { analytics } from './analytics.js'
import { REPO, external, help, obsGuide } from './help.js'
import { otherLanguage, switchLanguage, t } from './i18n.js'
import { landing } from './landing.js'
import { theme, themeButton } from './theme.js'
import { VIEW_BOX, VIEW_VIDEO } from './view.js'
import qrcode from 'qrcode-generator'

const app = document.getElementById('app')
// ID vai no fragmento (#), que o navegador não envia ao servidor do site
const [mode, hashId] = location.hash.slice(1).split('=')
// o PeerJS testa o WebRTC ao carregar e trava a página inicial: só entra no celular, no OBS e no /app
const usesPeer = ['cam', 'obs'].includes(mode) || location.pathname.replace(/\/$/, '') === '/app'
const { phone } = usesPeer ? await import('./phone.js') : {}
const { watch } = usesPeer ? await import('./viewer.js') : {}
// só recarrega pra entrar ou sair de câmera/OBS: as âncoras da página inicial não recarregam
addEventListener('hashchange', () => (['cam', 'obs'].includes(mode) || /^#(cam|obs)=/.test(location.hash)) && location.reload())

// 128 bits aleatórios; quem tem o ID vê a câmera
const isId = (v) => /^gvc-[0-9a-f]{32}$/.test(v ?? '')
const newId = () => 'gvc-' + Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('')

// OBS fica de fora: o fundo dele precisa continuar transparente
if (mode !== 'obs') {
  theme()
  document.body.className = 'bg-page text-fg antialiased'
}

if (!window.RTCPeerConnection) {
  app.textContent = t('Este navegador não suporta WebRTC.', 'This browser does not support WebRTC.')
} else if (mode === 'cam' || mode === 'obs') {
  if (!isId(hashId)) app.textContent = t('Link inválido. Escaneie o QR code de novo.', 'Invalid link. Scan the QR code again.')
  else if (mode === 'cam') phone(app, hashId)
  else obs(hashId)
} else {
  analytics()
  if (location.pathname.replace(/\/$/, '') === '/app') desktop()
  else landing(app)
}

function obs(id) {
  document.body.className = 'bg-transparent text-white'
  app.innerHTML = `
    <div class="fixed! inset-0 ${VIEW_BOX}"><video class="${VIEW_VIDEO}" autoplay muted playsinline></video></div>
    <audio autoplay></audio>
    <p role="status" class="fixed bottom-2 left-2 rounded bg-black/70 px-2 py-1 text-sm empty:hidden"></p>`
  const audio = app.querySelector('audio')
  watch(id, app.querySelector('video'), (msg) => (app.querySelector('p').textContent = msg), null, null, (mic) => (audio.srcObject = mic))
}

function desktop() {
  let id = localStorage.getItem('gaveta-cam-id')
  if (!isId(id)) localStorage.setItem('gaveta-cam-id', (id = newId()))

  // No dev o QR aponta pro IP da rede (não localhost) e o OBS usa o HTTP local
  const camBase = import.meta.env.DEV ? `https://${__LAN_IP__}:${__PORT__}/` : location.origin + '/'
  const obsBase = import.meta.env.DEV ? `http://127.0.0.1:${__PORT__ + 1}/` : location.origin + '/'
  const camUrl = `${camBase}#cam=${id}`
  const obsUrl = `${obsBase}#obs=${id}`

  const qr = qrcode(0, 'M')
  qr.addData(camUrl)
  qr.make()

  const step = (n, title, body) => `
    <li class="flex gap-4">
      <span aria-hidden="true" class="flex size-11 shrink-0 items-center justify-center rounded-full bg-navy text-xl font-bold text-lime">${n}</span>
      <div class="min-w-0 flex-1"><h2 class="text-2xl leading-tight font-bold">${title}</h2>${body}</div>
    </li>`
  const button = 'rounded-lg border-2 border-line bg-surface px-4 py-2 font-semibold hover:border-accent disabled:opacity-40'
  const slider = (name, label, min, max) => `
    <label class="flex flex-col gap-1 font-semibold">${label}
      <input type="range" name="${name}" min="${min}" max="${max}" step="0.05" class="accent-accent disabled:opacity-40" />
    </label>`

  app.innerHTML = `
    <header class="border-b border-line bg-surface">
      <nav class="mx-auto flex max-w-5xl items-center gap-5 p-4 text-sm font-semibold">
        <a class="mr-auto flex items-center gap-2 font-mono text-lg font-bold" href="/"><img src="/favicon.png" alt="" class="size-8 rounded-lg">gaveta-cam</a>
        ${themeButton()}<button id="lang" class="underline">${otherLanguage}</button>
      </nav>
    </header>
    <main class="mx-auto flex max-w-5xl flex-col gap-8 p-4 md:py-8">
      <p class="rounded-lg bg-soft p-3 font-semibold md:hidden">${t('Abra este site no PC. O celular entra pelo QR code que aparece lá.', 'Open this site on your PC. The phone joins with the QR code shown there.')}</p>
      <h1 class="text-3xl font-black tracking-tight">${t('Conecte o celular', 'Connect your phone')}</h1>
      <div id="stage" class="flex flex-col gap-8">
        <div id="pair" class="grid items-start gap-8 md:grid-cols-[20rem_1fr]">
          <div data-secret class="mx-auto w-full max-w-xs">
            <div id="qr" class="rounded-2xl border-4 border-royal bg-white p-3" role="img" aria-label="${t('QR code para abrir a câmera no celular', 'QR code to open the camera on the phone')}"></div>
            <details class="mt-2 text-sm text-muted"><summary class="cursor-pointer">${t('Sem leitor de QR? Ver o link', 'No QR reader? Show the link')}</summary><a id="cam" class="break-all underline"></a></details>
          </div>
          <ol class="flex flex-col gap-6">
            ${step(1, t('Escaneie o QR com o celular', 'Scan the QR code with your phone'), `<p class="mt-1 text-muted">${t('Celular e PC na <b>mesma rede</b> Wi-Fi.', 'Phone and PC on the <b>same Wi-Fi</b> network.')}</p>`)}
            ${step(2, t('Toque em "Ligar câmera"', 'Tap "Start camera"'), `<p class="mt-1 text-muted">${t('Permita o acesso. O vídeo aparece nesta página.', 'Allow access. The video shows up on this page.')}</p>`)}
            ${window.chrome?.webview ? step(3, t('Na chamada, escolha "Gaveta Cam"', 'In your call, pick "Gaveta Cam"'), `<p class="mt-1 text-muted">${t('Pode minimizar este app, mas não feche.', 'You can minimize this app, but do not close it.')}</p>`) : ''}
            ${step(
              3,
              t('Opcional: usar no Meet ou Zoom', 'Optional: use it in Meet or Zoom'),
              `<p class="mt-1 text-muted">${t('Precisa do OBS, um programa gratuito.', 'Needs OBS, a free program.')}</p>
              <details class="mt-2"><summary class="cursor-pointer font-semibold underline">${t('Ver como, com o OBS', 'Show how, with OBS')}</summary>
                ${obsGuide()}
                <div data-secret class="mt-3 flex flex-col gap-2">
                  <label class="flex flex-col gap-1 font-semibold">${t('Link para o OBS', 'OBS link')}
                    <span class="flex gap-2 font-normal">
                      <input readonly class="min-w-0 flex-1 rounded-lg border-2 border-line bg-surface p-2 text-xs" />
                      <button id="copy" class="rounded-lg bg-btn px-4 font-semibold text-btn-fg">${t('Copiar', 'Copy')}</button>
                    </span>
                  </label>
                  <p class="text-sm text-muted">${t('Ou', 'Or')} <a id="drag" class="underline">${t('arraste este link para dentro do OBS', 'drag this link into OBS')}</a>: ${t('a fonte já entra em 1280x720.', 'the source is created at 1280x720.')}</p>
                </div>
                <p data-hidden-note class="mt-3 text-sm text-muted">${t('O link está oculto. Use o botão "Mostrar QR e links".', 'The link is hidden. Use the "Show QR and links" button.')}</p>
              </details>`,
            )}
          </ol>
        </div>
        <section class="flex flex-col gap-3">
          <p role="status" class="rounded-lg bg-soft p-3 font-semibold empty:hidden"></p>
          <div class="${VIEW_BOX} aspect-video w-full rounded-2xl border border-line bg-ink">
            <p id="empty" class="absolute inset-0 flex items-center justify-center p-4 text-center text-white/70">${t('O vídeo do celular aparece aqui', 'Your phone video shows up here')}</p>
            <video class="${VIEW_VIDEO}" autoplay muted playsinline></video>
          </div>
          <p id="stats" class="font-mono text-sm text-muted empty:hidden"></p>
          <div class="flex flex-wrap gap-2">
            <button id="pause" class="${button} aria-pressed:border-accent aria-pressed:bg-soft" aria-pressed="false">${t('Pausar', 'Pause')}</button>
            <button id="flip" class="${button}">${t('Trocar câmera', 'Switch camera')}</button>
            <button id="rotate" class="${button}">${t('Girar 90°', 'Rotate 90°')}</button>
            <button id="mirror" class="${button}">${t('Espelhar', 'Mirror')}</button>
            <button id="quality" class="${button}">720p</button>
            <button id="blur" class="${button} aria-pressed:border-accent aria-pressed:bg-soft" aria-pressed="false" hidden>${t('Desfocar fundo', 'Blur background')}</button>
            <button id="secrets" class="${button} md:ml-auto"></button>
            <button id="renew" class="${button}">${t('Gerar novo link', 'Generate new link')}</button>
          </div>
          <p id="blurnote" class="text-sm font-semibold empty:hidden"></p>
          <div id="sound" class="flex flex-col gap-2 rounded-lg border-2 border-accent bg-surface p-3" hidden>
            <label class="flex flex-wrap items-center gap-2 font-semibold">${t('Microfone do celular ligado. Tocar em:', 'Phone microphone is on. Play it on:')}
              <select id="output" class="max-w-full rounded-lg border-2 border-line bg-surface p-2 font-normal">
                <option value="off">${t('Não tocar', 'Do not play')}</option>
                <option value="default">${t('Saída padrão do computador', 'Computer default output')}</option>
              </select>
              <button id="outputs" class="${button}">${t('Listar outras saídas', 'List other outputs')}</button>
            </label>
            <p id="soundnote" class="text-sm font-semibold empty:hidden"></p>
            <p class="text-sm text-muted">${t('Para o Meet ou Zoom ouvirem, é preciso um cabo de áudio virtual instalado à parte (por exemplo, VB-CABLE): escolha o cabo aqui e, na chamada, use o cabo como microfone. Em caixas de som, o áudio pode dar eco.', 'For Meet or Zoom to hear it you need a virtual audio cable installed separately (VB-CABLE, for example): pick the cable here and use it as the microphone in the call. Speakers may cause echo.')}</p>
            <audio></audio>
          </div>
          <details id="adjust" class="rounded-lg border-2 border-line bg-surface p-3">
            <summary class="cursor-pointer font-semibold">${t('Ajustar imagem', 'Adjust picture')}</summary>
            <div class="mt-3 grid gap-3 sm:grid-cols-2">
              ${slider('zoom', 'Zoom', 1, 4)}
              ${slider('x', t('Mover para os lados', 'Move sideways'), -1, 1)}
              ${slider('y', t('Mover para cima e baixo', 'Move up and down'), -1, 1)}
              ${slider('bright', t('Brilho', 'Brightness'), 0.5, 1.5)}
              ${slider('contrast', t('Contraste', 'Contrast'), 0.5, 1.5)}
              <button id="reset" class="${button} self-end">${t('Voltar ao padrão', 'Reset')}</button>
            </div>
          </details>
          <p class="text-sm text-muted">${t('<b>Quem tiver o QR ou os links vê a sua câmera.</b> Não compartilhe nem mostre na live. "Gerar novo link" troca o QR e o link do OBS; os antigos deixam de valer.', '<b>Anyone with the QR code or links can see your camera.</b> Do not share them or show them on stream. "Generate new link" changes the QR code and the OBS link; the old ones stop working.')}</p>
        </section>
      </div>
      ${help()}
      <p class="text-sm text-muted">${t('Código aberto (MIT).', 'Open source (MIT).')} ${external(REPO, t('Contribua no GitHub', 'Contribute on GitHub'))}</p>
    </main>`

  const $ = (s) => app.querySelector(s)
  if (window.chrome?.webview) $('ol > li:last-child').hidden = true
  $('#qr').innerHTML = qr.createSvgTag({ scalable: true })
  $('#cam').href = $('#cam').textContent = camUrl
  $('input[readonly]').value = obsUrl
  // layer-*: o OBS lê da URL arrastada pra criar a fonte e tira antes de salvar
  $('#drag').href = `${obsBase}?layer-name=gaveta-cam&layer-width=1280&layer-height=720#obs=${id}`
  $('#drag').onclick = (e) => e.preventDefault()
  $('#lang').onclick = switchLanguage
  $('#copy').onclick = async () => {
    await navigator.clipboard.writeText(obsUrl)
    $('#copy').textContent = t('Copiado', 'Copied')
  }
  if (import.meta.env.DEV && !__LAN_IP__) {
    app.querySelector('main').prepend(t('Não achei o IP da rede. Conecte o PC ao Wi-Fi e reinicie, ou use LAN_IP=x.x.x.x npm run dev.', 'Network IP not found. Connect the PC to Wi-Fi and restart, or use LAN_IP=x.x.x.x npm run dev.'))
  }
  // QR e links somem quando o vídeo chega (não vazar em tela compartilhada) e só voltam
  // no botão: queda ou reload no meio da chamada não pode reexibir sozinho
  const hideSecrets = (hide) => {
    app.querySelectorAll('[data-secret]').forEach((el) => (el.hidden = hide))
    $('[data-hidden-note]').hidden = !hide
    $('#pair').classList.toggle('md:grid-cols-[20rem_1fr]', !hide)
    // com o QR escondido, o vídeo sobe pro topo
    $('#stage').classList.toggle('flex-col', !hide)
    $('#stage').classList.toggle('flex-col-reverse', hide)
    $('#secrets').textContent = hide ? t('Mostrar QR e links', 'Show QR and links') : t('Ocultar QR e links', 'Hide QR and links')
    if (hide) sessionStorage.setItem('gaveta-cam-oculto', id)
    else sessionStorage.removeItem('gaveta-cam-oculto')
  }
  hideSecrets(sessionStorage.getItem('gaveta-cam-oculto') === id)
  $('#secrets').onclick = () => hideSecrets(!$('[data-secret]').hidden)

  let live = false
  let view
  const sliders = app.querySelectorAll('#adjust input')
  const showControls = (v) => {
    view = v
    $('#quality').textContent = v.hd ? '1080p' : '720p'
    $('#pause').ariaPressed = String(v.paused)
    $('#pause').textContent = v.paused ? t('Retomar', 'Resume') : t('Pausar', 'Pause')
    for (const input of sliders) {
      if (input !== document.activeElement) input.value = v[input.name] // não briga com quem está arrastando
      input.disabled = (input.name === 'x' || input.name === 'y') && v.zoom === 1
    }
  }
  // desfoque é feito pelo app Windows; no navegador o botão nem aparece
  if (window.gavetaDesfoque) {
    const blur = (on) => {
      $('video').dataset.blur = on ? '1' : ''
      $('#blur').ariaPressed = String(on)
      localStorage.setItem('gaveta-cam-desfoque', on ? '1' : '')
      $('#blurnote').textContent = ''
    }
    $('#blur').hidden = false
    $('#blur').onclick = () => blur($('#blur').ariaPressed !== 'true')
    blur(localStorage.getItem('gaveta-cam-desfoque') === '1')
    document.addEventListener('gaveta-desfoque-falhou', () => ($('#blurnote').textContent = t('Não consegui carregar o desfoque, então a imagem toda ficou borrada. Desligue o desfoque para voltar ao normal.', 'Could not load the blur, so the whole picture stays blurred. Turn blur off to get back to normal.')))
  }

  const player = $('#sound audio')
  const output = $('#output')
  const note = (msg) => ($('#soundnote').textContent = msg)
  async function playSound() {
    if (output.value === 'off' || !player.srcObject) return player.pause()
    try {
      await player.setSinkId?.(output.value === 'default' ? '' : output.value)
      await player.play()
      note('')
    } catch {
      output.value = 'off'
      player.pause()
      note(t('Não consegui tocar nessa saída. Escolha de novo.', 'Could not play on that output. Pick it again.'))
    }
  }
  const choose = (value) => {
    output.value = [...output.options].some((o) => o.value === value) ? value : 'off'
    playSound()
  }
  async function listOutputs() {
    const devices = (await navigator.mediaDevices?.enumerateDevices()) ?? []
    for (const d of devices) {
      if (d.kind !== 'audiooutput' || !d.label || ['default', 'communications'].includes(d.deviceId)) continue
      if (![...output.options].some((o) => o.value === d.deviceId)) output.add(new Option(d.label, d.deviceId))
    }
    choose(localStorage.getItem('gaveta-cam-saida') ?? 'off')
  }
  output.onchange = () => {
    localStorage.setItem('gaveta-cam-saida', output.value)
    playSound()
  }
  // o navegador só mostra os nomes das saídas depois de liberar o microfone deste PC
  $('#outputs').onclick = async () => {
    try {
      const probe = await navigator.mediaDevices.getUserMedia({ audio: true })
      probe.getTracks().forEach((track) => track.stop())
      await listOutputs()
      note('')
    } catch {
      note(t('Para listar as saídas, o navegador pede acesso ao microfone deste computador (nada é gravado nem enviado). Sem isso, dá para usar a saída padrão.', 'To list outputs the browser asks for access to this computer\'s microphone (nothing is recorded or sent). Without it you can still use the default output.'))
    }
  }
  listOutputs()
  const hearPhone = (mic) => {
    if (player.srcObject === mic) return
    player.srcObject = mic
    $('#sound').hidden = !mic
    playSound()
  }

  const { send, revoke } = watch(id, $('video'), (msg) => {
    $('[role=status]').textContent = msg
    $('#empty').hidden = Boolean($('video').srcObject)
    if (!msg && !live) hideSecrets(true)
    live = !msg
  }, (s) => {
    $('#stats').textContent = s ? `${s.width}×${s.height} · ${s.fps} fps` : ''
  }, showControls, hearPhone)

  $('#pause').onclick = () => send('pausar')
  $('#flip').onclick = () => send('camera')
  $('#reset').onclick = () => send('padrao')
  for (const input of sliders) input.oninput = () => send({ ajuste: { [input.name]: Number(input.value) } })

  $('#rotate').onclick = () => send('girar')
  $('#mirror').onclick = () => send('espelhar')
  $('#quality').title = t('Trocar entre 720p e 1080p', 'Switch between 720p and 1080p')
  $('#quality').onclick = () => send('qualidade')

  // outra aba do PC trocou o link: acompanha
  addEventListener('storage', (e) => e.key === 'gaveta-cam-id' && location.reload())
  $('#renew').onclick = async () => {
    if (!confirm(t('Gerar um novo link? Você vai precisar escanear o QR de novo e colar o novo link no OBS.', 'Generate a new link? You will need to scan the QR again and paste the new link into OBS.'))) return
    $('#renew').disabled = true
    if (!(await revoke())) alert(t('O celular não confirmou o desligamento. Se a página antiga estiver aberta nele, feche.', 'The phone did not confirm. If the old page is open on it, close it.'))
    localStorage.setItem('gaveta-cam-id', newId())
    location.reload()
  }
}
