import { DOWNLOAD, REPO, details, external, limitItems, list, privacyItems } from './help.js'
import { otherLanguage, switchLanguage, t } from './i18n.js'
import { themeButton } from './theme.js'

const wrap = 'mx-auto max-w-5xl px-4'
const title = 'text-3xl font-black tracking-tight md:text-4xl'
const cta = 'inline-block rounded-xl px-8 py-4 text-xl font-bold'
const primary = `${cta} bg-btn text-btn-fg`
const onBrand = `${cta} bg-lime text-ink` // dentro do degradê

export function landing(app) {
  const steps = [
    [t('Abra no PC', 'Open it on the PC'), t('Clique em "Usar agora". Um QR code aparece na tela.', 'Click "Use it now". A QR code shows up.')],
    [t('Escaneie com o celular', 'Scan it with the phone'), t('Na mesma rede Wi-Fi. Toque em "Ligar câmera" e permita o acesso.', 'On the same Wi-Fi network. Tap "Start camera" and allow access.')],
    [t('Pronto: o vídeo está no PC', 'Done: the video is on the PC'), t('Para aparecer na chamada, use o app para Windows ou o OBS.', 'To show up in a call, use the Windows app or OBS.')],
  ]
  const features = [
    [t('Frontal ou traseira', 'Front or back camera'), t('Troque no próprio celular.', 'Switch right on the phone.')],
    [t('Ajuste pelo PC', 'Adjust from the PC'), t('Troque a câmera, dê zoom, gire e acerte o brilho sem encostar no celular.', 'Switch camera, zoom, rotate and fix brightness without touching the phone.')],
    [t('Pausa sem derrubar', 'Pause without dropping'), t('Um botão no PC ou no celular deixa a imagem preta e o som mudo.', 'One button on the PC or phone blacks out the picture and mutes the sound.')],
    [t('Tela escura no celular', 'Dark screen on the phone'), t('Continua transmitindo com a tela preta. Em telas OLED, gasta menos bateria.', 'Keeps streaming with a black screen. On OLED screens it saves battery.')],
    [t('Reconecta sozinho', 'Reconnects on its own'), t('Depois de uma queda ou de recarregar a página.', 'After a drop or a page reload.')],
    [t('Tela acesa', 'Screen stays on'), t('Onde o navegador permite. Onde não permite, ele avisa.', 'Where the browser allows it. Where it does not, you get a warning.')],
    [t('QR escondido na chamada', 'QR hidden during calls'), t('O QR e os links somem quando o vídeo chega.', 'The QR code and links disappear once video arrives.')],
    [t('Novo link quando quiser', 'New link any time'), t('Gerar um novo invalida o anterior.', 'Generating a new one cancels the old one.')],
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

  app.innerHTML = `
    <header>
      <nav class="${wrap} flex flex-wrap items-center gap-x-3 gap-y-2 py-4 sm:gap-x-5 text-sm font-semibold">
        <span class="mr-auto flex items-center gap-2 font-mono text-lg font-bold"><img src="/favicon.png" alt="" class="size-8 rounded-lg">gaveta-cam</span>
        <a class="hidden sm:block" href="#baixar">${t('Baixar', 'Download')}</a>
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
              <a class="font-semibold underline" href="#baixar">${t('Baixar o app para Windows', 'Download the Windows app')}</a>
            </div>
          </div>
          <img src="/logo.png" width="512" height="512" alt="Gaveta Cam" class="mx-auto w-full max-w-sm rounded-3xl border border-white/20">
        </div>
      </section>

      <section id="baixar" class="${wrap} pt-16">
        <p class="inline-block rounded-full bg-navy px-3 py-1 font-mono text-sm font-bold text-lime uppercase">${t('Novo', 'New')}</p>
        <h2 class="${title} mt-4">${t('App para Windows, sem precisar do OBS', 'Windows app, no OBS needed')}</h2>
        <p class="mt-3 max-w-2xl text-muted">${t('O celular aparece como a câmera "Gaveta Cam" no Meet. Windows 10 ou 11, 64 bits.', 'Your phone shows up as the "Gaveta Cam" camera in Meet. 64-bit Windows 10 or 11.')}</p>
        ${list('ol', [
          t('Baixe e abra o <b>GavetaCam-Setup.exe</b>.', 'Download and open <b>GavetaCam-Setup.exe</b>.'),
          t('O app não é assinado: se o Windows avisar, clique em <b>Mais informações</b> → <b>Executar assim mesmo</b>. Aceite o pedido de administrador.', 'The app is not signed: if Windows warns you, click <b>More info</b> → <b>Run anyway</b>. Accept the administrator prompt.'),
          t('Abra o <b>Gaveta Cam</b> pela área de trabalho e leia o QR code com o celular.', 'Open <b>Gaveta Cam</b> from the desktop and scan the QR code with your phone.'),
          t('Na chamada, escolha a câmera <b>Gaveta Cam</b>. Pode minimizar o app, mas não feche.', 'In the call, pick the <b>Gaveta Cam</b> camera. You can minimize the app, but do not close it.'),
        ])}
        <a class="${primary} mt-8" href="${DOWNLOAD}">${t('Baixar para Windows (41 MB)', 'Download for Windows (41 MB)')}</a>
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

      <section class="${wrap} pb-16">
        <div class="brand rounded-3xl px-6 py-12 md:px-12">
          <h2 class="${title}">${t('Código aberto (MIT)', 'Open source (MIT)')}</h2>
          <p class="mt-3 max-w-2xl text-lg">${t('Contribuições são bem-vindas: conte como foi no seu celular, sugira uma ideia ou mande um pull request.', 'Contributions are welcome: tell us how it went on your phone, suggest an idea or send a pull request.')}</p>
          <p class="mt-3 text-lg font-bold">${t('Obrigado a quem está testando e contribuindo!', 'Thanks to everyone testing and contributing!')}</p>
          <div class="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            ${external(REPO, t('Ver no GitHub', 'View on GitHub'), onBrand)}
            ${external(`${REPO}/blob/main/CONTRIBUTING.md`, t('Como contribuir', 'How to contribute'))}
          </div>
        </div>
      </section>

    </main>
    <footer class="${wrap} border-t border-line py-6 text-sm text-muted">gaveta-cam · ${external(`${REPO}/blob/main/LICENSE`, 'MIT', 'underline')} © Jhonatas Correa</footer>`

  app.querySelector('#lang').onclick = switchLanguage
  // a página é montada por JS: o navegador não rola sozinho pra âncora
  document.getElementById(location.hash.slice(1))?.scrollIntoView()
}
