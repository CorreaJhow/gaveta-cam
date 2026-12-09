# 2 — Qualidade 1080p (`feat/1080p`)

**Objetivo:** escolher 720p ou 1080p e ver o que está chegando de fato.

## Critérios de aceite
- [x] Opção 720p/1080p na tela do PC, lembrada na próxima vez
- [x] Celular captura na resolução escolhida e a câmera virtual entrega a mesma
- [x] Tela mostra resolução e fps recebidos
- [x] 1080p mantém pelo menos 25 fps nesta máquina; se não mantiver, fica documentado e 720p segue padrão
- [ ] iPhone que não entrega 1080p continua funcionando
- [x] Teste automático cobre as duas resoluções

Medido em 08/12/2026 com celular falso: 30 fps na câmera virtual em 720p e 1080p (antes de passar para WebGL, 1080p fazia 7 fps).
Testado pelo Jhow com iPhone em 08/12/2026. Pendente: um celular que não entregue 1080p.

## Fora de escopo
4K, 60 fps.

## Dúvidas
- O Meet pode reenviar em 720p mesmo recebendo 1080p; o ganho maior pode aparecer só em gravação.
