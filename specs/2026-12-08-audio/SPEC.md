# 4 — Áudio (`feat/audio`)

**Objetivo:** usar o microfone do celular na chamada.

## Critérios de aceite
- [ ] Áudio desligado por padrão; liga com um toque no celular, que mostra quando o microfone está ativo
- [ ] PC mostra o nível do som
- [ ] No Windows, o app toca o som numa saída virtual que o Meet usa como microfone
- [ ] Sem o cabo virtual instalado, o app explica o que falta e o vídeo continua
- [ ] Som e imagem sem atraso perceptível entre si (teste do Jhow)
- [ ] Privacidade do site e `Permissions-Policy` atualizadas

## Caminho
O Windows não deixa um app comum criar microfone: precisa de driver. Usar um cabo de áudio virtual que a pessoa instala (ex.: VB-CABLE), sem redistribuir.

## Fora de escopo
Driver próprio.

## Dúvidas
- Aceita depender de um programa de terceiro? Conferir a licença antes de começar.
