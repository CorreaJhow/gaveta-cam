# Handoff — 12/12/2026

**No PR #7, ainda não publicado:** 2.5.0 (revisão geral, Pausar e tela escura). Falta merge, Release e deploy. No ar segue a v2.4.0. Levantamento em `specs/2026-12-12-revisao/LEVANTAMENTO.md`.

**Sem teste ainda:** no iPhone, pausar, tela escura e layout deitado; Zoom, Android, PC que nunca teve o projeto, microfone no Meet com cabo de áudio virtual.

**Nova versão:** versão no `app/GavetaCam.csproj` e `package.json`, `npm ci`, `app/empacotar.ps1`, Release com `dist/GavetaCam-Setup.exe` e `npx vercel deploy --prod`. O `npm run build` apaga `dist/`: empacote por último.
