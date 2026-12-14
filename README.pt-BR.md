<p align="center"><img src="docs/logo.png" width="220" alt="Gaveta Cam"></p>

<p align="center"><img src="docs/hero.svg" width="100%" alt="gaveta-cam: um celular na gaveta mandando vídeo para o computador"></p>

<p align="center"><a href="README.md">English</a> · <b>Português</b></p>

<p align="center"><a href="https://github.com/CorreaJhow/gaveta-cam/releases/latest/download/GavetaCam-Setup.exe"><b>Baixar para Windows</b></a> · <a href="https://gaveta-cam.vercel.app">Abrir o site</a> · <a href="#como-ajudar">Como ajudar</a></p>

# Não tem webcam? Use o celular que está parado na gaveta.

**gaveta-cam** transforma um celular sobrando em câmera do PC, direto no navegador. Sem instalar app no celular, sem conta. No Windows, um app pequeno ainda entrega o vídeo como a webcam **Gaveta Cam** no Meet e em outras chamadas, sem OBS.

**Experimente: https://gaveta-cam.vercel.app**

<p align="center"><img src="docs/landing-pt.png" width="94%" alt="Página inicial: Não tem webcam? Use o celular parado na gaveta, com o botão Usar agora"></p>

<p align="center">
  <img src="docs/pc-pt.png" width="68%" alt="Página do PC mostrando o vídeo do celular, com botões de trocar câmera, girar, espelhar, qualidade e ajuste de imagem">
  <img src="docs/phone-pt.png" width="25%" alt="Página do celular transmitindo, com botões de girar, espelhar, microfone e trocar câmera">
</p>
<p align="center"><sub>Prints reais, feitos com a câmera de teste (falsa) do Chrome.</sub></p>

## Como usar

1. No PC, abra https://gaveta-cam.vercel.app e clique em **Usar agora** (ou vá direto em [/app](https://gaveta-cam.vercel.app/app)).
2. Escaneie o QR code com o celular e toque em **Ligar câmera**.
3. O vídeo aparece no PC. Deixe a tela do celular ligada, de preferência deitado.

### Como webcam no Windows, sem OBS (app, experimental)

Precisa de Windows 10 ou 11, 64 bits.

1. Baixe o [GavetaCam-Setup.exe](https://github.com/CorreaJhow/gaveta-cam/releases/latest/download/GavetaCam-Setup.exe) e abra.
2. O app não é assinado: se o Windows avisar, clique em *Mais informações* → *Executar assim mesmo*. Aceite o pedido de administrador.
3. Abra o **Gaveta Cam** pela área de trabalho, leia o QR code com o celular e escolha **Gaveta Cam** na chamada. Pode minimizar o app, mas não feche.
4. No Meet, em *Configurações* → *Vídeo*, deixe a resolução de envio em alta definição.

Para atualizar, rode o instalador novo por cima. Para remover: *Configurações* do Windows → *Aplicativos instalados* → *Gaveta Cam*.

Para gerar o instalador a partir do código (rode `npm ci` antes; precisa do [.NET 10 SDK](https://dotnet.microsoft.com/download) e do [Inno Setup 6](https://jrsoftware.org/isinfo.php)):

```powershell
powershell -ExecutionPolicy Bypass -File app\empacotar.ps1
```

A câmera usa o filtro DirectShow do [UnityCapture](https://github.com/schellingb/UnityCapture) (MIT), baixado de um commit fixo e conferido por hash.

### Como webcam com o OBS

1. No [OBS Studio](https://obsproject.com): *Fontes* → *+* → *Navegador*, cole o **link do OBS** da página do PC, 1280 × 720.
2. *Iniciar Câmera Virtual*.
3. Escolha **OBS Virtual Camera** no app da chamada. Se disser que a câmera está em uso ou ela não aparecer, feche o navegador por completo e abra de novo.

## O que faz

**No navegador e no OBS**

- **720p ou 1080p**, com a resolução e os fps na tela do PC.
- **Controle pelo PC:** trocar câmera frontal/traseira, girar, espelhar, zoom, enquadramento, brilho e contraste. A escolha vale em todos os visores e persiste ao recarregar.
- **Microfone opcional**, desligado por padrão e ligado só pelo celular. No PC você escolhe a saída.
- **Pausar** pelo PC ou pelo celular: imagem preta e microfone mudo, sem derrubar a conexão.
- **Tela escura** no celular: segue transmitindo com a tela preta.
- Reconecta sozinho depois de quedas e recarregamentos.
- Mantém a tela do celular acesa onde o navegador suporta Wake Lock, e avisa onde não suporta.
- Esconde o QR code e os links quando o vídeo chega, para não vazarem ao compartilhar a tela. **Gerar novo link** invalida o anterior.
- Interface em português e inglês, clara e escura.

**Só no app para Windows**

- Webcam virtual **Gaveta Cam**, sem OBS, com os mesmos ajustes de imagem.
- **Fundo desfocado**, desligado por padrão e processado todo no PC (MediaPipe).

## Como funciona

```
celular (dono do ID aleatório) ──vídeo WebRTC──▶ página do PC
          │                    └──vídeo WebRTC──▶ fonte Navegador do OBS
          └── só o pareamento: broker público do PeerJS
```

É um site estático, sem backend próprio. Cada visor recebe a própria chamada de vídeo, então cada visor a mais pesa no upload do celular.

## Privacidade e segurança

- **Quem tiver o link (QR, link da câmera ou do OBS) vê a sua câmera** enquanto a página do celular estiver aberta, e também pode mexer na imagem, trocar a câmera, pausar ou retomar e revogar. Não há senha.
- O microfone nunca é ligado de longe: só o botão no celular liga, e ele volta desligado ao recarregar.
- O desfoque roda no seu PC; nenhuma imagem é enviada para fora por causa dele.
- **Nunca toque em "Ligar câmera" num link que outra pessoa mandou.** A câmera só liga depois desse toque; recarregar a aba reconecta, abrir o link de novo pede o toque outra vez.
- O ID de pareamento tem 128 bits aleatórios, fica no navegador do PC e vai no fragmento da URL (`#`), que não é enviado ao servidor do site.
- **O pareamento passa pelo broker público do [PeerJS](https://peerjs.com)**, um terceiro. Ele vê o ID, os IPs e os metadados da conexão. Quem o opera poderia, em tese, usar o ID para se conectar à sua câmera.
- **O outro lado vê o seu endereço IP**, como é comum no WebRTC.
- O vídeo vai criptografado (DTLS-SRTP) e o site não grava nada. A hospedagem (Vercel) registra acessos como qualquer site.
- Ao trocar o link, o celular conectado é avisado para desligar o antigo. Se ele não estava conectado na hora, feche a página antiga nele.

- A página inicial e a tela do PC (`/app`) contam visitas de forma anônima com o Vercel Web Analytics (sem cookies). As telas da câmera e do OBS não o carregam, e as URLs vão sem query nem fragmento, então o ID de pareamento não é incluído.

## Limitações

- Precisa de internet para o pareamento, mesmo na mesma rede.
- Use os dois aparelhos na mesma rede. O PeerJS 1.5 já vem com o STUN do Google e relays TURN do PeerJS configurados (um vídeo retransmitido continuaria cifrado), mas os nomes dos servidores TURN não resolviam em 08/12/2026, então em redes diferentes ou restritas pode não conectar.
- A página do celular precisa ficar aberta, em primeiro plano e com a tela ligada.
- A webcam virtual só existe no Windows. Não há microfone virtual: para o Meet ou Zoom ouvirem o celular, é preciso um cabo de áudio virtual instalado à parte (por exemplo, VB-CABLE).
- O instalador não é assinado, então o Windows mostra um aviso.

**O que foi testado**

- Com iPhone de verdade: vídeo no OBS e no Google Meet; no app Windows, Meet no Opera GX e (08/12/2026) 1080p, controles pelo PC, microfone e fundo desfocado.
- Testes automáticos com câmera falsa: pareamento, os dois visores, reconexão, qualidade, controles, microfone, troca de link e cabeçalhos de segurança; no app Windows, o que a "Gaveta Cam" entrega de fato (30 fps em 720p e 1080p, cerca de 28 fps em 720p com desfoque, no PC do autor).
- Ainda sem teste: Android, Zoom, um PC que nunca teve o projeto e o microfone por cabo virtual numa chamada.

## Como ajudar

Não precisa programar:

- **Conte como foi no seu aparelho.** Preencha o [formulário de dois minutos](https://github.com/CorreaJhow/gaveta-cam/issues/new?template=aparelho.yml): celular, navegador do PC, programa de chamada, o que funcionou e o que não. Falha ajuda tanto quanto sucesso.
- **Teste o que ninguém testou ainda:** Android, Zoom, Teams, Discord, um Windows limpo, o microfone com cabo virtual.
- **Sugira uma ideia** ou relate um bug nas [issues](https://github.com/CorreaJhow/gaveta-cam/issues).
- **Dê uma estrela** no repositório ou mande para quem tem um celular parado na gaveta.

Se você programa, estes problemas estão abertos (abra uma issue antes, para combinar o caminho):

- Conectar em redes diferentes (um servidor TURN que funcione).
- Assinatura do instalador, de preferência uma opção gratuita para código aberto.
- Webcam virtual para macOS ou Linux.

Pull requests são bem-vindos: o [CONTRIBUTING.md](CONTRIBUTING.md#português) explica como rodar e testar.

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
src/          site: página inicial, do PC, do celular, visor, textos
app/          app Windows (C#, WebView2): câmera virtual, desfoque, instalador
test/         testes de ponta a ponta (site e app)
specs/        escopo e critérios de aceite
docs/         imagens do README
vercel.json   cabeçalhos de segurança e a rota /app
```

Stack: Vite, Tailwind CSS, PeerJS, qrcode-generator. App Windows: .NET 10, WinForms, WebView2, WebGL2, MediaPipe, Inno Setup, UnityCapture.

## Licença

[MIT](LICENSE) © Jhonatas Correa
