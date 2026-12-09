# Handoff — 08/12/2026

**Publicado:** v2.1.0 (instalador único) e site na Vercel.

**Em PR (rascunho), empilhados nesta ordem:** #3 1080p → #4 controles → #5 áudio → #6 desfoque. A branch `feat/desfoque` tem tudo junto.

**Falta antes do merge:** teste do Jhow com o iPhone (pendências no fim de cada `specs/*/SPEC.md`).

**Para testar tudo junto** (feche o Gaveta Cam instalado antes):
```powershell
cd C:\workspace\projetos\gaveta-cam; git switch feat/desfoque; dotnet build app -c Release
Start-Process npm.cmd -ArgumentList 'run','dev'
$env:GAVETA_URL='http://127.0.0.1:5184/app'; .\app\bin\Release\net10.0-windows\GavetaCam.exe
```

**Publicar depois:** mesclar #3 a #6 em ordem (apontando cada um para `main`), `npm ci`, `app/empacotar.ps1`, Release v2.4.0 com `dist/GavetaCam-Setup.exe` e `npx vercel deploy --prod`. O `npm run build` apaga `dist/`: empacote por último.
