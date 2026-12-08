# v2 — app Windows sem OBS + site para terceiros

**Objetivo:** usar o celular como câmera "Gaveta Cam" no Meet/Zoom sem OBS, mantendo o site aberto a outras pessoas.

## Critérios de aceite — app (`app/`)
- [ ] Prova: "Gaveta Cam" aparece no Chrome e recebe quadros de teste (pendente: registrar o filtro pede administrador/UAC)
- [ ] App abre, mostra o QR e recebe o vídeo do celular (mesmo site e protocolo)
- [ ] "Gaveta Cam" funciona em Meet, Zoom, Opera GX e Chrome
- [ ] Girar e espelhar valem na câmera virtual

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
- Registrar a DLL? Comando ainda não testado (PowerShell, confere o hash e abre um UAC):

```powershell
$d = "$env:LOCALAPPDATA\gaveta-cam"; New-Item -ItemType Directory -Force $d | Out-Null
$dll = "$d\UnityCaptureFilter64.dll"
curl.exe -sL -o $dll https://raw.githubusercontent.com/schellingb/UnityCapture/3ed54c325e0ad71afcf4f246c07e5e17b3d7f2d2/Install/UnityCaptureFilter64.dll
if ((Get-FileHash $dll).Hash -ne '72812F5363D8ECB45632253F8C8C888844B1B62E27616F3C8CC21064CCDE25E5') { throw 'hash diferente' }
Start-Process regsvr32 -Verb RunAs -Wait -ArgumentList "`"$dll`" `"/i:UnityCaptureName=Gaveta Cam`""
```

Remover: `Start-Process regsvr32 -Verb RunAs -ArgumentList "/u `"$env:LOCALAPPDATA\gaveta-cam\UnityCaptureFilter64.dll`""`
