<p align="center"><img src="docs/hero.svg" width="100%" alt="gaveta-cam: um celular na gaveta mandando vídeo para o computador"></p>

<p align="center"><a href="README.md">English</a> · <b>Português</b></p>

# Não tem webcam? Use o celular que está parado na gaveta.

**gaveta-cam** transforma um celular sobrando em câmera do PC, direto no navegador. Sem instalar app no celular, sem conta.

**Experimente: https://gaveta-cam.vercel.app**

<p align="center">
  <img src="docs/pc-pt.png" width="68%" alt="Página do PC mostrando o vídeo do celular, com botões de girar, espelhar e gerar novo link">
  <img src="docs/phone-pt.png" width="25%" alt="Página do celular transmitindo, com botões de girar, espelhar e trocar câmera">
</p>
<p align="center"><sub>Prints reais, feitos com a câmera de teste (falsa) do Chrome.</sub></p>

## Como usar

1. No PC, abra https://gaveta-cam.vercel.app.
2. Escaneie o QR code com o celular e toque em **Ligar câmera**.
3. O vídeo aparece no PC. Deixe a tela do celular ligada, de preferência deitado.

### Como webcam no Meet, Zoom etc. (precisa do OBS)

1. No [OBS Studio](https://obsproject.com): *Fontes* → *+* → *Navegador*, cole o **link do OBS** da página do PC, 1280 × 720.
2. *Iniciar Câmera Virtual*.
3. Escolha **OBS Virtual Camera** no app da chamada. Se disser que a câmera está em uso ou ela não aparecer, feche o navegador por completo e abra de novo.

## O que faz

- Câmera frontal ou traseira, giro de 90 em 90°, espelhamento. Girar e espelhar valem também no link do OBS e persistem ao recarregar.
- Reconecta sozinho depois de quedas e recarregamentos.
- Mantém a tela do celular acesa onde o navegador suporta Wake Lock, e avisa onde não suporta.
- Esconde o QR code e os links quando o vídeo chega, para não vazarem ao compartilhar a tela.
- **Gerar novo link** invalida o anterior.
- Interface em português e inglês.

## Como funciona

```
celular (dono do ID aleatório) ──vídeo WebRTC──▶ página do PC
          │                    └──vídeo WebRTC──▶ fonte Navegador do OBS
          └── só o pareamento: broker público do PeerJS
```

É um site estático, sem backend próprio. Cada visor recebe a própria chamada de vídeo, então cada visor a mais pesa no upload do celular.

## Privacidade e segurança

- **Quem tiver o link (QR, link da câmera ou do OBS) vê a sua câmera** enquanto a página do celular estiver aberta, e também pode girar, espelhar e revogar. Não há senha.
- **Nunca toque em "Ligar câmera" num link que outra pessoa mandou.** A câmera só liga depois desse toque; recarregar a aba reconecta, abrir o link de novo pede o toque outra vez.
- O ID de pareamento tem 128 bits aleatórios, fica no navegador do PC e vai no fragmento da URL (`#`), que não é enviado ao servidor do site.
- **O pareamento passa pelo broker público do [PeerJS](https://peerjs.com)**, um terceiro. Ele vê o ID, os IPs e os metadados da conexão. Quem o opera poderia, em tese, usar o ID para se conectar à sua câmera.
- **O outro lado vê o seu endereço IP**, como é comum no WebRTC.
- O vídeo vai criptografado (DTLS-SRTP) e o site não grava nada. A hospedagem (Vercel) registra acessos como qualquer site.
- Ao trocar o link, o celular conectado é avisado para desligar o antigo. Se ele não estava conectado na hora, feche a página antiga nele.

## Limitações

- Só vídeo, sem áudio. Precisa de internet, mesmo na mesma rede.
- Use os dois aparelhos na mesma rede. O PeerJS 1.5 já vem com o STUN do Google e relays TURN do PeerJS configurados (um vídeo retransmitido continuaria cifrado), mas os nomes dos servidores TURN não resolviam em 08/12/2026, então em redes diferentes ou restritas pode não conectar.
- A página do celular precisa ficar aberta, em primeiro plano e com a tela ligada.
- Para usar como webcam do sistema, por enquanto precisa do OBS.

**O que foi testado:** o teste automático de ponta a ponta roda no Chrome de desktop com câmera falsa (pareamento, os dois visores, reconexão, girar/espelhar, troca de link, cabeçalhos de segurança). Ele não cobre celular de verdade: iPhone/Safari, modelos Android, a troca real frontal/traseira e o Wake Lock ainda não foram verificados. Relatos nas issues são bem-vindos.

## Desenvolvimento

Precisa de Node 22.12+.

```bash
npm install
npm run dev     # HTTPS na rede local, https://localhost:5183
npm run build   # site estático em dist/
npm test        # ponta a ponta; precisa de internet e Chrome (ou BROWSER=msedge)
```

`SITE=https://seu-deploy npm test` roda o teste contra um site publicado.

Teste local com celular: os dois na mesma rede, aceite o aviso do certificado autoassinado em cada aparelho. Em desenvolvimento o link do OBS é `http://127.0.0.1:5184/...` (só no mesmo PC), porque o navegador do OBS recusa certificado autoassinado. Se o QR code sair com o IP errado, defina `LAN_IP=192.168.x.x`. Se o celular não abrir a página, libere o Node.js no firewall.

```
src/          site: página do PC, do celular, visor, textos
test/         teste de ponta a ponta
specs/        escopo e critérios de aceite
docs/         imagens do README
vercel.json   cabeçalhos de segurança
```

Stack: Vite, Tailwind CSS, PeerJS, qrcode-generator.

## Licença

[MIT](LICENSE) © Jhonatas Correa
