# gaveta-cam

[English](README.md) | **Português**

Transforme o celular parado na gaveta em webcam do PC. Abra a página, escaneie o QR code e pronto. Sem app, sem conta, sem banco, sem backend próprio.

No ar: https://gaveta-cam.vercel.app

## Funcionalidades

- Escaneie o QR code no PC e a câmera do celular aparece (iPhone/Safari ou Android/Chrome)
- Alterna entre câmera frontal e traseira
- Gira (de 90 em 90°) e espelha, pelo PC ou pelo celular; vale também no OBS e persiste ao recarregar
- Mantém a tela do celular acesa (Wake Lock), com aviso quando não há suporte
- Link limpo, só com o vídeo, para Browser Source no OBS (e dali a câmera virtual)
- Reconecta sozinho depois de quedas e recarregamentos
- Gera um link novo para invalidar o anterior

Só vídeo, sem áudio.

## Como rodar

Precisa de Node 22.12+ e dos dois aparelhos na mesma rede.

```bash
npm install
npm run dev
```

1. No PC abra `https://localhost:5183` e aceite o aviso do certificado autoassinado.
2. Escaneie o QR code com o celular e toque em **Ligar câmera** (recarregar a aba reconecta sozinho). Aceite o aviso lá também (Safari: *Mostrar Detalhes* → *visitar este site*; Chrome: *Avançado* → *Ir para*) e libere a câmera.
3. Deixe a página do celular aberta, com a tela acesa, de preferência deitado.

Abra sempre o mesmo endereço no PC: o ID de pareamento é guardado por origem.

### OBS

1. Copie o link do OBS que aparece na página do PC.
2. OBS → *Fontes* → *+* → *Navegador*, cole o link, largura 1280 e altura 720.

Atalho: arraste o link "arraste este link" da página do PC para a janela do OBS e confirme; a fonte Navegador já é criada em 1280x720.

3. *Iniciar Câmera Virtual* e escolha "OBS Virtual Camera" no Zoom, Meet etc.

Na versão publicada (HTTPS) é só abrir o site e escanear: sem aviso de certificado, e o link do OBS usa o mesmo endereço.

Em desenvolvimento o link é `http://127.0.0.1:5184/...`, porque o navegador do OBS recusa certificado autoassinado. Só funciona com o OBS no mesmo PC e com o `npm run dev` rodando.

### Problemas comuns

- **O celular não abre a página:** libere o Node.js no firewall e confira se o roteador não isola os aparelhos do Wi-Fi (comum em rede de visitante).
- **QR code com IP errado** (VPN, placa virtual): defina `LAN_IP=192.168.x.x` antes do `npm run dev`.

## Privacidade e segurança

- **Quem tiver o link (QR, link da câmera ou do OBS) vê a sua câmera** enquanto a página do celular estiver aberta, e também pode girar, espelhar e revogar. Não há senha. Não compartilhe nem mostre na live; a página do PC esconde o QR e os links quando o vídeo chega.
- **Nunca toque em "Ligar câmera" num link que outra pessoa mandou.** A câmera só liga depois desse toque; a aprovação vale para aquela aba do navegador (recarregar reconecta, abrir o link de novo pede o toque outra vez).
- O ID de pareamento tem 128 bits aleatórios, fica no `localStorage` do navegador do PC e vai no fragmento da URL (`#`), que não é enviado ao servidor do site. **Gerar novo link** na página do PC troca o ID: escaneie o QR novo e cole o novo link no OBS. O celular conectado é avisado para desligar o antigo. Se ele não estava conectado na hora, feche a página antiga nele.
- **A sinalização passa pelo broker público do [PeerJS](https://peerjs.com)**, um terceiro. Ele enxerga o ID de pareamento, os IPs e os metadados da conexão. Quem o opera poderia, em tese, usar o ID para se conectar à sua câmera.
- **O outro lado vê o seu endereço IP**, como é comum no WebRTC.
- O vídeo vai criptografado (DTLS-SRTP). O PeerJS 1.5 já vem com o STUN do Google e relays TURN do próprio PeerJS configurados; um vídeo retransmitido continuaria cifrado. Os nomes dos servidores TURN não resolviam em 08/12/2026, então na prática só conexões diretas funcionaram: em redes diferentes ou restritas pode não conectar.
- A versão publicada envia Content-Security-Policy e outros cabeçalhos de segurança (`vercel.json`). Precisa de internet, mesmo em rede local.

## Desenvolvimento

```bash
npm run build   # site estático em dist/, serve em qualquer hospedagem estática com HTTPS
npm test        # ponta a ponta com câmera falsa; precisa de internet e Chrome (ou BROWSER=msedge)
                # SITE=https://seu-deploy npm test roda contra o site publicado
```

Stack: Vite, Tailwind CSS, PeerJS, qrcode-generator. O celular é o dono do ID de pareamento; cada visor (PC, OBS) conecta nele e recebe a própria chamada de vídeo, então cada visor a mais pesa no upload do celular.

A interface está em português e inglês (segue o navegador, com troca na página).

## Licença

[MIT](LICENSE) © Jhonatas Correa
