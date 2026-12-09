# Contributing

**English** · [Português](#português)

Contributions are welcome: bug reports, "it worked / did not work on my phone", ideas and pull requests.

## Run

Node 22.12+.

```bash
npm install
npm run dev   # https://localhost:5183 (phone: same network, accept the certificate warning)
```

## Test

```bash
npm test      # end-to-end; needs internet and Chrome (or BROWSER=msedge)
```

## Windows app (optional)

Needs the .NET 10 SDK. `npm ci`, then `dotnet build app -c Release`. To run it against your local site: `GAVETA_URL=http://127.0.0.1:5184/app` with `npm run dev` running. `node test/app.mjs celular` reads what the virtual camera delivers; it needs the camera installed (run the installer once) and the installed app closed.

## Pull request

1. Fork and create a branch from `main`.
2. Keep it small. For a new feature, open an issue first.
3. Run `npm test`. UI text needs both Portuguese and English: `t('pt', 'en')`.
4. Do not weaken the protections: tap to start the camera, QR/links hidden once video arrives, video accepted only from the paired ID, microphone turned on only from the phone, blur never leaking the background, headers in `vercel.json`, privacy warnings, and analytics never receiving the pairing ID.
5. Open the PR describing what changed and which devices and browsers you tried.

Never post a real QR code or pairing link in issues, PRs or screenshots.

## Português

Contribuições são bem-vindas: bugs, "funcionou / não funcionou no meu celular", ideias e pull requests. Pode escrever em português.

### Rodar

Node 22.12+.

```bash
npm install
npm run dev   # https://localhost:5183 (celular: mesma rede, aceite o aviso do certificado)
```

### Testar

```bash
npm test      # ponta a ponta; precisa de internet e Chrome (ou BROWSER=msedge)
```

### App Windows (opcional)

Precisa do .NET 10 SDK. `npm ci` e depois `dotnet build app -c Release`. Para rodar contra o site local: `GAVETA_URL=http://127.0.0.1:5184/app` com o `npm run dev` ligado. `node test/app.mjs celular` lê o que a câmera virtual entrega; precisa da câmera instalada (rode o instalador uma vez) e do app instalado fechado.

### Pull request

1. Faça um fork e crie um branch a partir do `main`.
2. Mantenha pequeno. Para recurso novo, abra uma issue antes.
3. Rode `npm test`. Texto de tela precisa de português e inglês: `t('pt', 'en')`.
4. Não enfraqueça as proteções: toque para ligar a câmera, QR/links escondidos quando o vídeo chega, vídeo aceito só do ID pareado, microfone ligado só pelo celular, desfoque sem deixar o fundo vazar, cabeçalhos do `vercel.json`, avisos de privacidade e o analytics nunca receber o ID de pareamento.
5. Abra o PR dizendo o que mudou e em quais aparelhos e navegadores testou.

Nunca publique um QR code ou link de pareamento real em issues, PRs ou prints.
