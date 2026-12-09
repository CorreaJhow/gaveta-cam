# 3 — Controles pelo PC (`feat/controles`)

**Objetivo:** ajustar a imagem sem levantar para mexer no celular.

## Critérios de aceite
- [x] Trocar câmera frontal/traseira pelo PC
- [x] Zoom e enquadramento (mover a imagem ampliada)
- [x] Brilho e contraste, com botão de voltar ao padrão
- [x] Tudo vale no visor do PC, no OBS e na câmera virtual, e persiste ao recarregar
- [x] Teste automático cobre zoom e troca de câmera

## Caminho
Mesmo canal de dados de girar/espelhar. Zoom óptico quando o navegador do celular expõe; senão, zoom digital.

## Fora de escopo
Foco e exposição manuais, filtros.

## Pendências
- Testar no iPhone: troca de câmera pelo PC, zoom e qual caminho ele usa (lente ou digital). O Chrome com câmera falsa não expõe zoom de lente, então só o digital foi testado.
- A câmera virtual só aplica zoom, brilho e contraste com o app 2.3.0 (o desenho é feito pelo app, não pelo site).

**08/12/2026:** testado pelo Jhow com iPhone, tudo ok.
