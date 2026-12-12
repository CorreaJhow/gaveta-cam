import { t } from './i18n.js'

export const REPO = 'https://github.com/CorreaJhow/gaveta-cam'
export const DOWNLOAD = `${REPO}/releases/latest/download/GavetaCam-Setup.exe`
export const external = (href, text, cls = 'font-semibold underline') => `<a class="${cls}" href="${href}" target="_blank" rel="noreferrer">${text}</a>`

// só texto fixo do app: pode ir como HTML
export const list = (tag, items) => `<${tag} class="${tag === 'ol' ? 'list-decimal' : 'list-disc'} mt-2 space-y-2 pl-5">${items.map((i) => `<li>${i}</li>`).join('')}</${tag}>`
export const details = (title, body) => `<details class="border-b border-line py-3"><summary class="cursor-pointer text-lg font-semibold">${title}</summary>${body}</details>`

export const obsGuide = () => {
  const obs = external('https://obsproject.com', 'OBS Studio', 'underline')
  return list('ol', [
    t(`Instale o ${obs}.`, `Install ${obs}.`),
    t('No OBS: Fontes → + → Navegador, cole o link do OBS abaixo, 1280 x 720.', 'In OBS: Sources → + → Browser, paste the OBS link below, 1280 x 720.'),
    t('Clique em <b>Iniciar Câmera Virtual</b>.', 'Click <b>Start Virtual Camera</b>.'),
    t('No Meet: Configurações → Vídeo → <b>OBS Virtual Camera</b>.', 'In Meet: Settings → Video → <b>OBS Virtual Camera</b>.'),
  ])
}

export const troubleItems = () => [
  t('Confira se o celular e o PC estão na mesma rede e se a tela do celular está acesa.', 'Check that phone and PC are on the same network and the phone screen is on.'),
  t('Use sempre o mesmo navegador no PC para manter o link.', 'Keep using the same PC browser to keep your link.'),
  t('Se disser que a câmera está em uso ou ela não aparecer no Meet, tente fechar o navegador por completo e abrir de novo.', 'If it says the camera is in use or it is not listed in Meet, try quitting the browser completely and opening it again.'),
]

export const privacyItems = () => [
  t('<b>Quem tiver o link vê a sua câmera</b>, e também pode mexer na imagem, trocar a câmera, pausar ou retomar e desligar (revogar) o link. Não há senha. Se vazar, gere um novo.', '<b>Anyone with the link can see your camera</b>, and can also adjust the picture, switch the camera, pause or resume, and revoke the link. There is no password. If it leaks, generate a new one.'),
  t('<b>Nunca toque em "Ligar câmera" num link que outra pessoa mandou.</b>', '<b>Never tap "Start camera" on a link someone else sent you.</b>'),
  t('O pareamento (sinalização) passa pelo broker público do PeerJS, um terceiro que vê o ID do link e os endereços IP. Quem o opera poderia, em tese, usar o ID para se conectar à sua câmera.', 'Pairing (signaling) goes through the public PeerJS broker, a third party that sees the link ID and IP addresses. Its operator could in theory use the ID to connect to your camera.'),
  t('O WebRTC conecta os aparelhos direto: quem estiver do outro lado vê o seu endereço IP.', 'WebRTC connects devices directly: whoever is on the other end can see your IP address.'),
  t('O vídeo vai criptografado (WebRTC) e este site não o grava. Não há conta nem banco de dados. A hospedagem (Vercel) registra acessos como qualquer site.', 'Video is encrypted (WebRTC) and this site does not record it. No account, no database. The host (Vercel) logs requests like any website.'),
  t('As visitas à página inicial e à tela de uso no PC são contadas de forma anônima (Vercel Web Analytics, sem cookies). As telas da câmera e do OBS não são contadas, e o ID do link não é enviado na contagem.', 'Visits to the home page and the PC screen are counted anonymously (Vercel Web Analytics, no cookies). The camera and OBS screens are not counted, and the link ID is not sent with the count.'),
]

export const limitItems = () => [
  t('Use o celular e o PC na mesma rede. Em redes diferentes (ex.: 4G), corporativas ou de visitante, pode não conectar. A biblioteca (PeerJS) já traz um STUN do Google e um relay TURN próprio, que retransmitiria o vídeo cifrado, mas esse relay não respondia em 08/12/2026.', 'Keep phone and PC on the same network. Across networks (e.g. mobile data), on corporate or guest Wi-Fi, it may not connect. The library (PeerJS) ships with a Google STUN server and its own TURN relay, which would forward the encrypted video, but that relay was not responding on 2026-12-08.'),
  t('A tela do celular precisa ficar ligada e a página aberta em primeiro plano.', 'The phone screen must stay on, with this page in the foreground.'),
  t('O microfone começa desligado e só liga pelo botão no celular. Precisa de internet.', 'The microphone starts off and is only turned on with the button on the phone. Internet required.'),
]

export const help = () => `
  <div class="text-muted">
    ${details(t('Não funcionou?', 'Not working?'), list('ul', troubleItems()))}
    ${details(t('Privacidade', 'Privacy'), list('ul', privacyItems()))}
    ${details(t('Limitações', 'Limitations'), list('ul', limitItems()))}
  </div>`
