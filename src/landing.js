import { DOWNLOAD, REPO, external, limitItems, list, privacyItems } from './help.js'
import { otherLanguage, switchLanguage, t } from './i18n.js'

// visual decidido em DESIGN.md: azul chapado do logo, serifa no título, "a gaveta abre" no hero
const COFFEE = 'https://link.mercadopago.com.br/coffewithpeephole'
const wrap = 'mx-auto max-w-6xl px-5'
const section = 'scroll-mt-20 py-[72px] md:py-28'
const h2 = 'font-display text-[34px] leading-[1.05] tracking-[-0.01em] md:text-[44px]'
const kicker = 'font-mono text-[13px] font-semibold tracking-[0.14em] uppercase'
const btn = 'go inline-flex items-center justify-center gap-2 rounded-[10px] px-6 py-3.5 text-[17px] font-semibold'
const primary = `${btn} bg-btn text-btn-fg hover:opacity-90`
const onBrand = `${btn} bg-lime text-ink hover:opacity-90` // dentro do azul

// Phosphor regular, embutido no build: nada de script ou fonte de fora (CSP)
const svgs = import.meta.glob(
  '/node_modules/@phosphor-icons/core/assets/regular/{arrow-right,arrows-clockwise,camera-rotate,coffee,download-simple,eye-slash,github-logo,link,moon,pause,shield-check,sliders-horizontal,sun,warning,windows-logo,lightbulb}.svg',
  { query: '?raw', import: 'default', eager: true },
)
const icon = (name, cls = 'size-5') => `<span data-icon aria-hidden="true" class="${cls}">${svgs[`/node_modules/@phosphor-icons/core/assets/regular/${name}.svg`]}</span>`

export function landing(app) {
  const steps = [
    [t('Abra no PC', 'Open it on the PC'), t('Clique em "Usar agora". Um QR code aparece na tela.', 'Click "Use it now". A QR code shows up.')],
    [t('Escaneie com o celular', 'Scan it with the phone'), t('Na mesma rede Wi-Fi. Toque em "Ligar câmera" e permita o acesso.', 'On the same Wi-Fi network. Tap "Start camera" and allow access.')],
    [t('Pronto: o vídeo está no PC', 'Done: the video is on the PC'), t('Para aparecer na chamada, use o app para Windows ou o OBS.', 'To show up in a call, use the Windows app or OBS.')],
  ]
  const features = [
    ['camera-rotate', t('Frontal ou traseira', 'Front or back camera'), t('Troque no próprio celular.', 'Switch right on the phone.')],
    ['sliders-horizontal', t('Ajuste pelo PC', 'Adjust from the PC'), t('Troque a câmera, dê zoom, gire e acerte o brilho sem encostar no celular.', 'Switch camera, zoom, rotate and fix brightness without touching the phone.')],
    ['pause', t('Pausa sem derrubar', 'Pause without dropping'), t('Um botão no PC ou no celular deixa a imagem preta e o som mudo.', 'One button on the PC or phone blacks out the picture and mutes the sound.')],
    ['moon', t('Tela escura no celular', 'Dark screen on the phone'), t('Continua transmitindo com a tela preta. Em telas OLED, gasta menos bateria.', 'Keeps streaming with a black screen. On OLED screens it saves battery.')],
    ['arrows-clockwise', t('Reconecta sozinho', 'Reconnects on its own'), t('Depois de uma queda ou de recarregar a página.', 'After a drop or a page reload.')],
    ['lightbulb', t('Tela acesa', 'Screen stays on'), t('Onde o navegador permite. Onde não permite, ele avisa.', 'Where the browser allows it. Where it does not, you get a warning.')],
    ['eye-slash', t('QR escondido na chamada', 'QR hidden during calls'), t('O QR e os links somem quando o vídeo chega.', 'The QR code and links disappear once video arrives.')],
    ['link', t('Novo link quando quiser', 'New link any time'), t('Gerar um novo invalida o anterior.', 'Generating a new one cancels the old one.')],
  ]
  const faq = [
    [t('Preciso instalar um app no celular?', 'Do I need an app on the phone?'), t('Não. Ele usa o navegador do celular.', 'No. It uses the phone browser.')],
    [t('Funciona no Meet e no Zoom?', 'Does it work in Meet and Zoom?'), t('Sim, com o app para Windows ou com o OBS. O Google Meet foi testado de verdade; o Zoom ainda não.', 'Yes, with the Windows app or with OBS. Google Meet was tested for real; Zoom not yet.')],
    [t('Funciona no 4G ou em outra rede?', 'Does it work on mobile data or another network?'), t('Pode não conectar. Use os dois na mesma rede.', 'It may not connect. Keep both on the same network.')],
    [t('Em quais celulares foi testado?', 'Which phones has it been tested on?'), t('Em aparelho de verdade, no iPhone 16 e no iPhone X. Android ainda não foi testado.', 'On real hardware, an iPhone 16 and an iPhone X. Android has not been tested yet.')],
    [t('O som vai junto?', 'Does it send audio?'), t('Só se você ligar o microfone no celular. O som toca no PC; para o Meet ouvir, precisa de um cabo de áudio virtual instalado à parte.', 'Only if you turn the microphone on in the phone. Sound plays on the PC; for Meet to hear it you need a separately installed virtual audio cable.')],
    [t('É grátis?', 'Is it free?'), t('Sim, e o código é aberto (MIT).', 'Yes, and it is open source (MIT).')],
    [t('Apareceu "câmera em uso". E agora?', 'It says "camera in use". Now what?'), t('Tente fechar o navegador por completo e abrir de novo.', 'Try quitting the browser completely and opening it again.')],
  ]
  const install = [
    t('Baixe e abra o <b>GavetaCam-Setup.exe</b>.', 'Download and open <b>GavetaCam-Setup.exe</b>.'),
    t('O app não é assinado: se o Windows avisar, clique em <b>Mais informações</b> → <b>Executar assim mesmo</b>. Aceite o pedido de administrador.', 'The app is not signed: if Windows warns you, click <b>More info</b> → <b>Run anyway</b>. Accept the administrator prompt.'),
    t('Abra o <b>Gaveta Cam</b> pela área de trabalho e leia o QR code com o celular.', 'Open <b>Gaveta Cam</b> from the desktop and scan the QR code with your phone.'),
    t('Na chamada, escolha a câmera <b>Gaveta Cam</b>. Pode minimizar o app, mas não feche.', 'In the call, pick the <b>Gaveta Cam</b> camera. You can minimize the app, but do not close it.'),
  ]
  const coffee = (cls, label = t('Me pague um café', 'Buy me a coffee')) =>
    `<a class="${cls}" href="${COFFEE}" target="_blank" rel="noreferrer">${icon('coffee')}<span>${label}</span></a>`
  const navLink = 'hidden text-muted hover:text-fg md:inline'

  app.innerHTML = `
  <div class="landing font-body text-[17px] leading-relaxed">
    <a href="#main" class="sr-only rounded-[10px] bg-surface px-3 py-2 focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50">${t('Pular para o conteúdo', 'Skip to content')}</a>
    <header class="sticky top-0 z-40 border-b border-line bg-page/90 backdrop-blur-sm">
      <nav class="${wrap} flex h-16 items-center gap-4 text-[15px] font-semibold sm:gap-6">
        <a href="/" class="mr-auto flex items-center gap-2 font-mono text-lg font-bold whitespace-nowrap"><img src="/favicon.png" alt="" width="32" height="32" class="size-8 rounded-lg">gaveta-cam</a>
        <a class="${navLink}" href="#baixar">${t('Baixar', 'Download')}</a>
        <a class="${navLink}" href="#como">${t('Como funciona', 'How it works')}</a>
        <a class="${navLink}" href="#perguntas">${t('Perguntas', 'FAQ')}</a>
        ${coffee('flex items-center gap-1.5 hover:text-accent [&>[data-icon]]:text-accent', `<span class="sm:hidden">${t('Café', 'Coffee')}</span><span class="hidden sm:inline">${t('Me pague um café', 'Buy me a coffee')}</span>`)}
        <a href="${REPO}" target="_blank" rel="noreferrer" aria-label="GitHub" class="flex items-center gap-2 rounded-[10px] border border-line px-2.5 py-1.5 hover:border-muted">${icon('github-logo')}<span class="hidden sm:inline">GitHub</span></a>
        <button data-theme-toggle type="button" class="text-muted hover:text-fg"><span class="when-light">${icon('moon')}<span class="sr-only">${t('Tema escuro', 'Dark theme')}</span></span><span class="when-dark">${icon('sun')}<span class="sr-only">${t('Tema claro', 'Light theme')}</span></span></button>
        <button id="lang" type="button" lang="${t('en', 'pt-BR')}" aria-label="${otherLanguage}" class="font-mono text-[13px] tracking-wider text-muted uppercase hover:text-fg">${t('EN', 'PT')}</button>
      </nav>
    </header>

    <main id="main">
      <section class="${wrap} grid items-center gap-12 pt-12 pb-[72px] md:grid-cols-12 md:pt-20 md:pb-28">
        <div class="min-w-0 md:col-span-6">
          <p class="${kicker} text-muted">${t('Código aberto · MIT · v2.5.0', 'Open source · MIT · v2.5.0')}</p>
          <h1 class="mt-5 font-display text-[44px] leading-[1.02] tracking-[-0.01em] text-balance md:text-[56px] lg:text-[68px]">${t('Não tem webcam? Use o celular parado na gaveta.', 'No webcam? Use the phone sitting in your drawer.')}</h1>
          <p class="mt-6 max-w-md text-muted">${t('Ele vira a câmera do PC, direto no navegador. Sem instalar app, sem conta.', 'It becomes your PC camera, right in the browser. No app to install, no account.')}</p>
          <div class="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
            <a id="use" class="${primary}" href="/app">${t('Usar agora', 'Use it now')}${icon('arrow-right')}</a>
            <a class="link font-semibold" href="#baixar">${t('Baixar o app para Windows', 'Download the Windows app')}</a>
          </div>
          <p class="mt-6 font-mono text-[13px] text-muted">${t('Grátis · funciona com o Meet pelo app ou pelo OBS', 'Free · works with Meet via the app or OBS')}</p>
        </div>

        <figure class="brand relative aspect-[5/4] overflow-hidden rounded-[18px] md:col-span-6">
          <img src="${t('/landing/pc-pt.webp', '/landing/pc-en.webp')}" width="1000" height="850" alt="${t('Tela do PC recebendo o vídeo do celular', 'PC screen receiving the phone video')}" class="absolute top-[10%] right-[5%] w-[56%] rounded-[10px] border-2 border-white">
          <svg aria-hidden="true" viewBox="0 0 100 80" preserveAspectRatio="none" class="absolute inset-0 size-full"><path class="sinal" d="M31 34 C 33 22, 37 20, 39 24" fill="none" stroke="#d4f53c" stroke-width="3" stroke-dasharray="6 8" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>
          <div class="absolute bottom-[7%] left-[5%] w-[30%] overflow-hidden">
            <img src="${t('/landing/phone-pt.webp', '/landing/phone-en.webp')}" width="360" height="640" alt="${t('Celular transmitindo a câmera', 'Phone streaming its camera')}" class="gaveta-phone mx-auto block w-[78%] rounded-t-[14px] border-x-2 border-t-2 border-white">
            <div aria-hidden="true" class="brand absolute inset-x-0 bottom-0 flex h-[38%] items-center justify-center border-x-[3px] border-b-[3px] border-white font-display text-[clamp(18px,4vw,34px)] text-lime">CAM</div>
          </div>
          <figcaption class="sr-only">${t('O celular sai da gaveta e manda o vídeo para o PC.', 'The phone comes out of the drawer and sends video to the PC.')}</figcaption>
        </figure>
      </section>

      <section id="como" class="${section} border-t border-line">
        <div class="${wrap}">
          <h2 class="${h2}">${t('Como funciona', 'How it works')}</h2>
          <ol class="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            ${steps.map(([h, p], i) => `<li class="border-t border-line pt-6"><span aria-hidden="true" class="font-mono text-[40px] leading-none font-semibold text-accent">0${i + 1}</span><h3 class="mt-5 text-xl font-semibold">${h}</h3><p class="mt-2 text-muted">${p}</p></li>`).join('')}
          </ol>
        </div>
      </section>

      <section id="baixar" class="${section} border-t border-line">
        <div class="${wrap} grid gap-12 md:grid-cols-12">
          <div class="md:col-span-7">
            <p class="${kicker} inline-block rounded-full bg-navy px-3 py-1 text-lime">${t('Novo', 'New')}</p>
            <h2 class="${h2} mt-5">${t('App para Windows, sem precisar do OBS', 'Windows app, no OBS needed')}</h2>
            <p class="mt-4 max-w-xl text-muted">${t('O celular aparece como a câmera "Gaveta Cam" no Meet.', 'Your phone shows up as the "Gaveta Cam" camera in Meet.')}</p>
            <ol class="mt-8 space-y-5">
              ${install.map((s, i) => `<li class="flex gap-4"><span aria-hidden="true" class="w-6 shrink-0 font-mono text-[15px] font-semibold text-accent">${i + 1}.</span><p>${s}</p></li>`).join('')}
            </ol>
          </div>
          <div class="self-start rounded-[10px] border border-line bg-surface p-6 md:col-span-5 md:p-8">
            <p class="flex items-center gap-3 font-mono text-[15px] font-semibold">${icon('windows-logo', 'size-6 text-accent')}GavetaCam-Setup.exe</p>
            <dl class="mt-6 divide-y divide-line border-y border-line text-[15px]">
              <div class="flex justify-between gap-4 py-3"><dt class="text-muted">${t('Tamanho', 'Size')}</dt><dd class="font-mono">41 MB</dd></div>
              <div class="flex justify-between gap-4 py-3"><dt class="text-muted">${t('Sistema', 'System')}</dt><dd class="text-right">${t('Windows 10 ou 11, 64 bits', '64-bit Windows 10 or 11')}</dd></div>
              <div class="flex justify-between gap-4 py-3"><dt class="text-muted">${t('Licença', 'License')}</dt><dd>MIT</dd></div>
            </dl>
            <a class="${primary} mt-6 w-full" href="${DOWNLOAD}">${icon('download-simple')}${t('Baixar para Windows', 'Download for Windows')}</a>
            <p class="mt-4 text-[15px] text-muted">${t('Prefere não instalar? A <a class="link text-fg" href="/app">tela de uso</a> ensina o caminho pelo OBS.', 'Rather not install? The <a class="link text-fg" href="/app">app screen</a> shows the OBS route.')}</p>
          </div>
        </div>
      </section>

      <section class="${section} border-y border-line bg-surface">
        <div class="${wrap} grid gap-12 md:grid-cols-12">
          <div class="md:col-span-4">
            <h2 class="${h2}">${t('O que ele faz', 'What it does')}</h2>
            <p class="mt-4 text-muted">${t('Pelo PC ou pelo próprio celular, sem conta e sem pagar.', 'From the PC or the phone itself, no account and no payment.')}</p>
          </div>
          <dl class="grid gap-x-10 sm:grid-cols-2 md:col-span-8">
            ${features.map(([ic, h, p]) => `<div class="border-t border-line py-5"><dt class="flex items-center gap-3 font-semibold">${icon(ic, 'size-6 text-accent')}${h}</dt><dd class="mt-1 pl-9 text-muted">${p}</dd></div>`).join('')}
          </dl>
        </div>
      </section>

      <section class="${section}">
        <div class="${wrap} grid gap-12 md:grid-cols-12">
          <div class="rounded-[10px] border border-line bg-surface p-6 md:col-span-7 md:p-8">
            <h2 class="${h2} flex items-center gap-3">${icon('shield-check', 'size-8 text-accent')}${t('Privacidade', 'Privacy')}</h2>
            <div class="text-muted [&_b]:text-fg">${list('ul', privacyItems())}</div>
          </div>
          <div class="md:col-span-5 md:pt-8">
            <h2 class="${h2} flex items-center gap-3">${icon('warning', 'size-8 text-accent')}${t('Limitações', 'Limitations')}</h2>
            <div class="text-muted">${list('ul', limitItems())}</div>
          </div>
        </div>
      </section>

      <section id="perguntas" class="${section} border-t border-line">
        <div class="${wrap} grid gap-12 md:grid-cols-12">
          <h2 class="${h2} md:col-span-4">${t('Perguntas frequentes', 'Frequently asked questions')}</h2>
          <div class="divide-y divide-line border-y border-line md:col-span-8">
            ${faq.map(([q, a]) => `<details class="py-5"><summary class="flex cursor-pointer list-none items-center justify-between gap-4 text-[19px] font-semibold">${q}</summary><p class="mt-3 max-w-2xl text-muted">${a}</p></details>`).join('')}
          </div>
        </div>
      </section>

      <section class="${wrap} pb-12">
        <div class="brand grid gap-8 rounded-[18px] px-6 py-12 md:grid-cols-12 md:items-end md:px-12 md:py-16">
          <div class="md:col-span-8">
            <h2 class="${h2}">${t('Código aberto (MIT)', 'Open source (MIT)')}</h2>
            <p class="mt-4 max-w-2xl">${t('Contribuições são bem-vindas: conte como foi no seu celular, sugira uma ideia ou mande um pull request.', 'Contributions are welcome: tell us how it went on your phone, suggest an idea or send a pull request.')}</p>
            <p class="mt-3 font-semibold">${t('Obrigado a quem está testando e contribuindo!', 'Thanks to everyone testing and contributing!')}</p>
          </div>
          <div class="flex flex-wrap items-center gap-x-6 gap-y-4 md:col-span-4 md:justify-end">
            <a class="${onBrand}" href="${REPO}" target="_blank" rel="noreferrer">${icon('github-logo')}${t('Ver no GitHub', 'View on GitHub')}</a>
            <a class="link font-semibold" href="${REPO}/blob/main/CONTRIBUTING.md" target="_blank" rel="noreferrer">${t('Como contribuir', 'How to contribute')}</a>
          </div>
        </div>
      </section>

      <section id="apoio" class="${wrap} pb-[72px] md:pb-28">
        <div class="flex flex-col gap-6 rounded-[10px] border border-line bg-surface p-6 md:flex-row md:items-center md:justify-between md:p-10">
          <div class="max-w-2xl">
            <p class="${kicker} text-muted">${t('Apoio', 'Support')}</p>
            <p class="mt-3 font-display text-[28px] leading-tight">${t('O gaveta-cam é grátis e vai continuar.', 'gaveta-cam is free and will stay free.')}</p>
            <p class="mt-3 text-muted">${t('Se te ajudou, um café ajuda a manter o projeto andando. Pix ou cartão, pelo Mercado Pago.', 'If it helped you, a coffee helps keep the project going. Pix or card, via Mercado Pago.')}</p>
          </div>
          ${coffee(`${primary} shrink-0`)}
        </div>
      </section>
    </main>

    <footer class="border-t border-line">
      <div class="${wrap} flex flex-wrap items-center justify-between gap-4 py-8 text-[15px] text-muted">
        <span class="flex items-center gap-2"><img src="/favicon.png" alt="" width="20" height="20" class="size-5 rounded">gaveta-cam · <a class="link" href="${REPO}/blob/main/LICENSE" target="_blank" rel="noreferrer">MIT</a> © Jhonatas Correa</span>
        <span class="flex flex-wrap items-center gap-5">${coffee('flex items-center gap-1.5 text-fg hover:text-accent')}${external('https://www.linkedin.com/in/jhonatas-r-correa', 'LinkedIn', 'hover:text-fg')}${external('https://www.instagram.com/jhow_correa', 'Instagram', 'hover:text-fg')}${external(REPO, 'GitHub', 'hover:text-fg')}</span>
      </div>
    </footer>
  </div>`

  app.querySelector('#lang').onclick = switchLanguage
  // a página é montada por JS: o navegador não rola sozinho pra âncora
  document.getElementById(location.hash.slice(1))?.scrollIntoView()
}
