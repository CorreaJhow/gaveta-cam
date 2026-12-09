# 4 — Áudio opcional (`feat/audio`)

**Objetivo:** quem quiser usa o microfone do celular; quem não quiser não percebe diferença.

## Critérios de aceite
- [x] Opção de habilitar e desabilitar o microfone, desligada por padrão
- [x] Desligada: nenhum pedido de permissão de microfone e nada muda no vídeo
- [x] Ligada: o celular mostra que o microfone está ativo e o PC toca o som na saída que a pessoa escolher
- [x] Texto curto explica que, para o Meet ouvir, é preciso um cabo de áudio virtual instalado à parte
- [x] Privacidade do site e `Permissions-Policy` atualizadas

## Fora de escopo
Driver próprio, instalar ou redistribuir programa de terceiro.

## Decisões
- Ligar o microfone só pelo celular: quem apenas tem o link não liga o microfone de ninguém.
- A escolha não fica salva no celular: recarregou, volta desligado.
- No PC começa em "Não tocar", para não dar eco sem a pessoa pedir.

## Pendências
- Testar no iPhone: se ligar o microfone interrompe o vídeo no Safari, e o som de verdade.
- Testar com um cabo de áudio virtual no Meet.
- Listar saídas pede o microfone do PC; em PC sem nenhum microfone, só a saída padrão.

**08/12/2026:** testado pelo Jhow com iPhone, tudo ok.
