import { t } from './i18n.js'

const list = (tag, items) => `<${tag} class="${tag === 'ol' ? 'list-decimal' : 'list-disc'} mt-2 space-y-1 pl-5">${items.map((i) => `<li>${i}</li>`).join('')}</${tag}>`
const block = (title, body, open = '') => `<details ${open} class="rounded border border-neutral-800 p-3"><summary class="cursor-pointer font-semibold">${title}</summary>${body}</details>`

// só texto fixo do app: pode ir como HTML
export const help = () => `
  <div class="flex flex-col gap-2 text-sm text-neutral-300">
    ${block(
      t('Como parear', 'How to pair'),
      list('ol', [
        t('Aponte a câmera do celular para o QR code e abra o link.', 'Point your phone camera at the QR code and open the link.'),
        t('No celular, toque em <b>Ligar câmera</b> e permita o acesso.', 'On the phone, tap <b>Start camera</b> and allow access.'),
        t('O vídeo aparece nesta página. Use sempre o mesmo navegador no PC para manter o link.', 'The video shows up on this page. Keep using the same PC browser to keep your link.'),
      ]),
      'open',
    )}
    ${block(
      t('Usar no Google Meet (com OBS)', 'Use it in Google Meet (with OBS)'),
      list('ol', [
        t('Instale o <a class="underline" href="https://obsproject.com" target="_blank" rel="noreferrer">OBS Studio</a>.', 'Install <a class="underline" href="https://obsproject.com" target="_blank" rel="noreferrer">OBS Studio</a>.'),
        t('No OBS: Fontes → + → Navegador, cole o link do OBS acima, 1280 x 720.', 'In OBS: Sources → + → Browser, paste the OBS link above, 1280 x 720.'),
        t('Clique em <b>Iniciar Câmera Virtual</b>.', 'Click <b>Start Virtual Camera</b>.'),
        t('No Meet: Configurações → Vídeo → <b>OBS Virtual Camera</b>.', 'In Meet: Settings → Video → <b>OBS Virtual Camera</b>.'),
        t('Se disser que a câmera está em uso ou ela não aparecer, feche o navegador por completo e abra de novo.', 'If it says the camera is in use or it is not listed, quit the browser completely and open it again.'),
      ]),
    )}
    ${block(
      t('Privacidade', 'Privacy'),
      list('ul', [
        t('<b>Quem tiver o link vê a sua câmera</b>, e também pode girar, espelhar e desligar (revogar) o link. Não há senha. Se vazar, gere um novo.', '<b>Anyone with the link can see your camera</b>, and can also rotate, mirror and revoke the link. There is no password. If it leaks, generate a new one.'),
        t('<b>Nunca toque em "Ligar câmera" num link que outra pessoa mandou.</b>', '<b>Never tap "Start camera" on a link someone else sent you.</b>'),
        t('O pareamento (sinalização) passa pelo broker público do PeerJS, um terceiro que vê o ID do link e os endereços IP. Quem o opera poderia, em tese, usar o ID para se conectar à sua câmera.', 'Pairing (signaling) goes through the public PeerJS broker, a third party that sees the link ID and IP addresses. Its operator could in theory use the ID to connect to your camera.'),
        t('O WebRTC conecta os aparelhos direto: quem estiver do outro lado vê o seu endereço IP.', 'WebRTC connects devices directly: whoever is on the other end can see your IP address.'),
        t('O vídeo vai criptografado (WebRTC) e este site não o grava. Não há conta nem banco de dados. A hospedagem (Vercel) registra acessos como qualquer site.', 'Video is encrypted (WebRTC) and this site does not record it. No account, no database. The host (Vercel) logs requests like any website.'),
      ]),
    )}
    ${block(
      t('Limitações', 'Limitations'),
      list('ul', [
        t('Use o celular e o PC na mesma rede. Em redes diferentes (ex.: 4G), corporativas ou de visitante, pode não conectar. A biblioteca (PeerJS) já traz um STUN do Google e um relay TURN próprio, que retransmitiria o vídeo cifrado, mas esse relay não respondia em 08/12/2026.', 'Keep phone and PC on the same network. Across networks (e.g. mobile data), on corporate or guest Wi-Fi, it may not connect. The library (PeerJS) ships with a Google STUN server and its own TURN relay, which would forward the encrypted video, but that relay was not responding on 2026-12-08.'),
        t('A tela do celular precisa ficar ligada e a página aberta em primeiro plano.', 'The phone screen must stay on, with this page in the foreground.'),
        t('Só vídeo, sem áudio. Precisa de internet.', 'Video only, no audio. Internet required.'),
      ]),
    )}
  </div>`
