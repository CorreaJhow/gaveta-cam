# 6 — Pausar e tela escura

**Objetivo:** sair de cena sem derrubar a conexão, e transmitir gastando menos o celular.

## Critérios de aceite
- [x] "Pausar" no celular e no PC: PC, OBS e Gaveta Cam ficam pretos, sem reconectar
- [x] Pausado, o microfone não envia som
- [x] A pausa sobrevive a recarregar o celular, e trocar de câmera não a desfaz
- [x] "Tela escura" no celular cobre a tela, o vídeo segue no PC, um toque volta
- [x] Erro ou link revogado tira a tela escura

## Caminho
`track.enabled = false` no celular: nada da câmera sai do aparelho e a chamada continua de pé.

## Fora de escopo
Baixar o brilho do aparelho (o navegador não deixa).

Aprovado pelo Jhow em 12/12/2026.

Testado só com câmera falsa (site e Gaveta Cam). Falta iPhone e Android.
