# 5 — Fundo desfocado (`feat/desfoque`)

**Objetivo:** desfocar o fundo na câmera virtual, em qualquer programa de chamada.

## Critérios de aceite
- [x] Liga/desliga no app, desligado por padrão
- [x] Processamento todo no PC, sem enviar imagem para fora
- [x] Mantém pelo menos 24 fps em 720p nesta máquina
- [x] Desligado, não consome CPU a mais
- [x] Modelo e licença incluídos no pacote

## Caminho
Segmentação de pessoa do MediaPipe (Apache 2.0), embutida no app.

## Fora de escopo
Trocar o fundo por imagem, desfoque no link do OBS.

## Decisões
- Os arquivos do MediaPipe saem de dentro do app, no mesmo endereço da página; o site ganhou `'wasm-unsafe-eval'` na política de segurança.
- Enquanto a segmentação carrega, ou se falhar, a imagem inteira fica borrada: o fundo nunca vaza.
- Com desfoque ligado, a prévia do app mostra o mesmo quadro que vai para a câmera.

## Pendências
- Testar numa chamada com o celular de verdade (borda de cabelo, movimento, pouca luz).
- Medido nesta máquina: 27,8 fps em 720p com desfoque. 1080p com desfoque não foi medido.
- Publicar o site antes (ou junto) do app 2.4.0: sem a nova política, o desfoque não carrega.

**08/12/2026:** testado pelo Jhow com iPhone, tudo ok.
