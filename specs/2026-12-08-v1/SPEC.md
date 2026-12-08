# v1 — celular como webcam

**Objetivo:** usar um celular parado como câmera do PC, pelo navegador.

Escopo definido no pedido de 08/12/2026.

## Critérios de aceite
- [x] PC mostra QR code; celular escaneia, libera a câmera e o vídeo aparece no PC
- [x] Alternar frontal/traseira (testado só com câmera falsa)
- [x] Tela acesa (Wake Lock), com aviso sem suporte
- [x] Link só com o vídeo para o OBS, com ID estável (testado em Chrome separado, não no OBS)
- [x] Reconecta após queda ou reload
- [x] Erros na tela: permissão negada, sem HTTPS, pareamento falhou
- [x] `npm run dev` em HTTPS na rede local, QR com o IP da rede
- [x] Botão "gerar novo link" invalida o anterior (pedido em 08/12/2026)
- [x] Girar 90° e espelhar, valendo no OBS e persistindo (pedido em 08/12/2026)
- [x] Link novo no celular exige toque em "Ligar câmera"; recarregar a aba reconecta sozinho
- [x] Publicado na Vercel (autorizado em 08/12/2026)
- [ ] Teste em iPhone/Android reais e no OBS (feito: iPhone 16 com OBS e Meet; faltam iPhone X e Android)

## Fora de escopo
Modo vigia/detecção de movimento (v2), áudio, login, backend.
