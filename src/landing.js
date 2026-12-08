import { REPO, details, external, limitItems, list, privacyItems } from './help.js'
import { otherLanguage, switchLanguage, t } from './i18n.js'
import { themeButton } from './theme.js'

const art = () => `
  <svg viewBox="600 40 560 260" class="w-full" role="img" aria-label="${t('Um celular saindo da gaveta manda vídeo para o computador', 'A phone coming out of a drawer sends video to a computer')}">
    <g stroke="#0b0f14" stroke-width="5" stroke-linejoin="round" fill="#fff">
      <rect x="668" y="62" width="92" height="170" rx="16"/>
      <circle cx="714" cy="92" r="9" fill="#2f5bff" stroke="none"/>
      <path d="M620 196h188v86H620z"/>
      <path d="M690 232h48"/>
    </g>
    <path class="sinal" d="M778 100C830 62 868 62 912 92" fill="none" stroke="#d4f53c" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 18"/>
    <g stroke="#fff" stroke-width="5" stroke-linejoin="round" fill="#0b0f14">
      <rect x="920" y="88" width="216" height="142" rx="10"/>
      <path d="M1002 230l-10 40h72l-10-40M968 282h120" fill="none"/>
      <path d="M1008 134v50l42-25z" fill="#d4f53c" stroke="none"/>
    </g>
  </svg>`

const wrap = 'mx-auto max-w-5xl px-4'
const title = 'text-3xl font-black tracking-tight md:text-4xl'
const cta = 'inline-block rounded-xl px-8 py-4 text-xl font-bold'
const primary = `${cta} bg-btn text-btn-fg`
const onBrand = `${cta} bg-lime text-ink` // dentro do degradê

export function landing(app) {
  const steps = [
    [t('Abra no PC', 'Open it on the PC'), t('Clique em "Usar agora". Um QR code aparece na tela.', 'Click "Use it now". A QR code shows up.')],
    [t('Escaneie com o celular', 'Scan it with the phone'), t('Na mesma rede Wi-Fi. Toque em "Ligar câmera" e permita o acesso.', 'On the same Wi-Fi network. Tap "Start camera" and allow access.')],
    [t('Pronto: o vídeo está no PC', 'Done: the video is on the PC'), t('Para aparecer no Meet ou Zoom, é opcional usar o OBS (gratuito).', 'To show up in Meet or Zoom, you can optionally use OBS (free).')],
  ]
  const features = [
    [t('Frontal ou traseira', 'Front or back camera'), t('Troque no próprio celular.', 'Switch right on the phone.')],
    [t('Girar e espelhar', 'Rotate and mirror'), t('Pelo PC ou pelo celular, valendo também no OBS.', 'From the PC or the phone, applied in OBS too.')],
    [t('Reconecta sozinho', 'Reconnects on its own'), t('Depois de uma queda ou de recarregar a página.', 'After a drop or a page reload.')],
    [t('Tela acesa', 'Screen stays on'), t('Onde o navegador permite. Onde não permite, ele avisa.', 'Where the browser allows it. Where it does not, you get a warning.')],
    [t('QR escondido na chamada', 'QR hidden during calls'), t('O QR e os links somem quando o vídeo chega.', 'The QR code and links disappear once video arrives.')],
    [t('Novo link quando quiser', 'New link any time'), t('Gerar um novo invalida o anterior.', 'Generating a new one cancels the old one.')],
  ]
  const faq = [
    [t('Preciso instalar um app no celular?', 'Do I need an app on the phone?'), t('Não. Ele usa o navegador do celular.', 'No. It uses the phone browser.')],
    [t('Funciona no Meet e no Zoom?', 'Does it work in Meet and Zoom?'), t('Com o OBS e a Câmera Virtual dele. O teste de verdade foi no Google Meet, no Chrome.', 'With OBS and its Virtual Camera. The real-world test was in Google Meet, on Chrome.')],
    [t('Funciona no 4G ou em outra rede?', 'Does it work on mobile data or another network?'), t('Pode não conectar. Use os dois na mesma rede.', 'It may not connect. Keep both on the same network.')],
    [t('Em quais celulares foi testado?', 'Which phones has it been tested on?'), t('Em aparelho de verdade, no iPhone 16. iPhone X e Android ainda não foram testados.', 'On real hardware, an iPhone 16. iPhone X and Android have not been tested yet.')],
    [t('O som vai junto?', 'Does it send audio?'), t('Não, só vídeo.', 'No, video only.')],
    [t('É grátis?', 'Is it free?'), t('Sim, e o código é aberto (MIT).', 'Yes, and it is open source (MIT).')],
    [t('Apareceu "câmera em uso". E agora?', 'It says "camera in use". Now what?'), t('Tente fechar o navegador por completo e abrir de novo.', 'Try quitting the browser completely and opening it again.')],
  ]

  app.innerHTML = `
    <header>
      <nav class="${wrap} flex flex-wrap items-center gap-x-3 gap-y-2 py-4 sm:gap-x-5 text-sm font-semibold">
        <span class="mr-auto font-mono text-lg font-bold">gaveta-cam</span>
        <a class="hidden sm:block" href="#como">${t('Como funciona', 'How it works')}</a>
        <a class="hidden sm:block" href="#perguntas">${t('Perguntas', 'FAQ')}</a>
        ${external(REPO, 'GitHub', '')}
        ${themeButton()}
        <button id="lang" class="underline">${otherLanguage}</button>
      </nav>
    </header>
    <main>
      <section class="${wrap}">
        <div class="brand grid items-center gap-8 rounded-3xl px-6 py-10 md:grid-cols-[1.2fr_1fr] md:px-12 md:py-16">
          <div>
            <h1 class="text-4xl leading-[1.05] font-black tracking-tight text-balance md:text-5xl">${t('Não tem webcam? Use o celular parado na gaveta.', 'No webcam? Use the phone sitting in your drawer.')}</h1>
            <p class="mt-4 max-w-md text-lg">${t('Ele vira a câmera do PC, direto no navegador. Sem instalar app, sem conta.', 'It becomes your PC camera, right in the browser. No app to install, no account.')}</p>
            <div class="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <a id="use" class="${onBrand}" href="/app">${t('Usar agora', 'Use it now')}</a>
              <a class="font-semibold underline" href="#como">${t('Ver como funciona', 'See how it works')}</a>
            </div>
          </div>
          ${art()}
        </div>
      </section>

      <section id="como" class="${wrap} py-16">
        <h2 class="${title}">${t('Como funciona', 'How it works')}</h2>
        <ol class="mt-8 grid gap-8 md:grid-cols-3">
          ${steps.map(([h, p], i) => `<li class="border-t-4 border-accent pt-4"><span aria-hidden="true" class="font-mono text-5xl font-bold">${i + 1}</span><h3 class="mt-3 text-xl font-bold">${h}</h3><p class="mt-2 text-muted">${p}</p></li>`).join('')}
        </ol>
      </section>

      <section class="border-y border-line bg-surface">
        <div class="${wrap} py-16">
          <h2 class="${title}">${t('O que ele faz', 'What it does')}</h2>
          <dl class="mt-8 grid gap-x-12 md:grid-cols-2">
            ${features.map(([h, p]) => `<div class="border-t border-line py-4"><dt class="text-lg font-bold text-accent">${h}</dt><dd class="mt-1 text-muted">${p}</dd></div>`).join('')}
          </dl>
        </div>
      </section>

      <section class="${wrap} grid gap-12 py-16 text-muted md:grid-cols-2">
        <div><h2 class="${title} text-fg">${t('Privacidade', 'Privacy')}</h2>${list('ul', privacyItems())}</div>
        <div><h2 class="${title} text-fg">${t('Limitações', 'Limitations')}</h2>${list('ul', limitItems())}</div>
      </section>

      <section id="perguntas" class="${wrap} pb-16">
        <h2 class="${title} mb-4">${t('Perguntas frequentes', 'Frequently asked questions')}</h2>
        ${faq.map(([q, a]) => details(q, `<p class="mt-2 max-w-2xl text-muted">${a}</p>`)).join('')}
      </section>

      <section class="${wrap}">
        <div class="brand rounded-3xl px-6 py-12 md:px-12">
          <h2 class="${title}">${t('Código aberto (MIT)', 'Open source (MIT)')}</h2>
          <p class="mt-3 max-w-2xl text-lg">${t('Contribuições são bem-vindas: conte como foi no seu celular, sugira uma ideia ou mande um pull request.', 'Contributions are welcome: tell us how it went on your phone, suggest an idea or send a pull request.')}</p>
          <div class="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            ${external(REPO, t('Ver no GitHub', 'View on GitHub'), onBrand)}
            ${external(`${REPO}/blob/main/CONTRIBUTING.md`, t('Como contribuir', 'How to contribute'))}
          </div>
        </div>
      </section>

      <section class="${wrap} py-16">
        <p class="inline-block rounded-full bg-navy px-3 py-1 text-lime font-mono text-sm font-bold uppercase">${t('Em breve', 'Coming soon')}</p>
        <h2 class="${title} mt-4">${t('App para Windows, sem precisar do OBS', 'A Windows app, no OBS needed')}</h2>
        <p class="mt-3 max-w-2xl text-muted">${t('A próxima etapa é um app com câmera virtual própria. Ele ainda não existe: hoje, para usar no Meet ou Zoom, o caminho é o OBS.', 'The next step is an app with its own virtual camera. It does not exist yet: today, OBS is the way into Meet or Zoom.')}</p>
        <a class="${primary} mt-8" href="/app">${t('Usar agora', 'Use it now')}</a>
      </section>
    </main>
    <footer class="${wrap} border-t border-line py-6 text-sm text-muted">gaveta-cam · ${external(`${REPO}/blob/main/LICENSE`, 'MIT', 'underline')} © Jhonatas Correa</footer>`

  app.querySelector('#lang').onclick = switchLanguage
  // a página é montada por JS: o navegador não rola sozinho pra âncora
  document.getElementById(location.hash.slice(1))?.scrollIntoView()
}
