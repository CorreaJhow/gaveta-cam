# 1 — Instalação sem susto (`feat/instalador`)

**Objetivo:** quem vem do site instala e usa o app sem ajuda.

## Critérios de aceite
- [ ] Um único `GavetaCam-Setup.exe`: instala app e câmera, cria atalhos e aparece em "Aplicativos instalados" para remover
- [ ] Atualizar por cima funciona, mantendo o pareamento
- [ ] Sem WebView2 na máquina, o instalador avisa e leva ao download
- [ ] Reabrir o app mantém o mesmo link; no iPhone, o site ensina a salvar a câmera na tela de início
- [ ] Testado em um PC que nunca teve o projeto (Jhow)
- [ ] Site e READMEs apontam para o instalador

## Caminho
Inno Setup, com a DLL baixada do commit fixo e conferida por hash no empacotamento.

## Fora de escopo
Atualização automática, loja da Microsoft.

## Dúvidas
- Assinatura do executável: pesquisar opções (inclusive gratuitas para código aberto) antes de prometer o fim do aviso do Windows.
