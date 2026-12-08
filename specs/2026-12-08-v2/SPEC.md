# v2 — app Windows sem OBS + site para terceiros

**Objetivo:** usar o celular como câmera "Gaveta Cam" no Meet/Zoom sem OBS, mantendo o site aberto a outras pessoas.

## Critérios de aceite — app (`app/`)
- [x] Prova: "Gaveta Cam" aparece no Chrome e recebe quadros de teste (`node test/app.mjs`)
- [x] App abre, mostra o QR e recebe o vídeo (`node test/app.mjs celular`, celular falso)
- [x] Girar e espelhar valem na câmera virtual; segue enviando minimizado
- [x] Instalar e remover por script, com atalho (`app/instalar.ps1`)
- [ ] "Gaveta Cam" funciona em Meet, Zoom, Opera GX e Chrome com celular de verdade (Chrome e Opera GX já enxergam a câmera)

## Falta
- Testar Zoom e Android.
- Conferir no Meet se a qualidade melhorou.

Publicado em 08/12/2026 (v2.0.0). Testado de verdade: iPhone X + app + Meet no Opera GX.

## Critérios de aceite — site
- [x] Como parear, uso com OBS no Meet e "câmera em uso: reinicie o navegador"
- [x] Aviso de privacidade e limitações
- [x] Português e inglês
- [x] Publicado na Vercel
- [x] Página inicial em `/`, tela de uso em `/app`, tema claro e escuro (pedido em 08/12/2026)
- [x] Visitas contadas (Vercel Web Analytics) sem nunca enviar o ID de pareamento
- [x] Toque exigido a cada abertura do link, QR/links ocultos com vídeo, chamada só do ID pareado, cabeçalhos de segurança

## Caminho da câmera virtual
**Escolhido:** filtro DirectShow do [UnityCapture](https://github.com/schellingb/UnityCapture) (MIT, DLL pronta de 158 KB, aceita nome próprio) + app em C#/.NET com WebView2: dispensa compilar C++.

Descartados: Softcam (MIT, mas exige o workload C++ do Visual Studio e também UAC); `MFCreateVirtualCamera` (media source em C++ registrada na máquina, só Windows 11).

Desenho: WebView2 abre a página do PC → quadros do vídeo vão a um canvas (com girar/espelhar) → C# grava na memória compartilhada que o filtro lê (`Source/shared.inl`).

Riscos: DLL sem atualização desde 2023; aceitação pelo Meet/Zoom só se confirma na prova.

## Fora de escopo
Áudio, instalador, filtro de 32 bits.

## Dúvidas
Nenhuma. DLL registrada em 08/12/2026.
