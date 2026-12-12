# Revisão geral — 12/12/2026

Branch `fix/revisao-geral`.

## Bugs corrigidos

Reproduzidos no navegador antes da correção:

| Bug | Efeito |
|---|---|
| Revogar o link enquanto o celular trocava de câmera | a câmera continuava ligada (privacidade) |
| Celular saía da conexão | o último quadro ficava congelado no PC (e na chamada) |
| Celular deitado | vídeo com 110 px de altura |
| Preferência estragada no navegador do celular | a página não abria |
| Site dizia "48 MB" | o instalador tem 41 MB |

Achados lendo o código (corrigidos, sem reprodução):

- Conexões mortas se acumulavam no celular.
- Um erro ao aplicar ajuste travava todos os ajustes seguintes.
- Visor que caía no meio da troca de câmera virava "erro na câmera".
- Uma falha ao escrever na câmera virtual parava o app até reabrir.
- Microfone podia abrir depois de o link ser revogado.
- Driver de vídeo reiniciado deixava a câmera parada.

## Melhorias técnicas feitas

- App sem programa lendo a câmera cai para ~2 fps (com desfoque ligado segue cheio, por causa da prévia).
- Abrir o app de novo traz a janela aberta para a frente.
- Sem internet ao abrir, o app tenta de novo sozinho; se a página travar, recarrega.
- Versão do instalador sai só do `GavetaCam.csproj`.
- CI no GitHub Actions (compila site e app).
- Metadados de compartilhamento (Open Graph) na página.
- Testes novos para os bugs; corrigido um falso positivo no helper `playing()`.

## Pendente (técnico)

| Item | Por que ficou |
|---|---|
| Conectar em redes diferentes (TURN) | precisa de um serviço externo (conta/custo) |
| Assinar o instalador | decisão e cadastro (há opção grátis para código aberto a pesquisar) |
| PC cria um `Peer` novo a cada 8 s enquanto espera o celular | mexe na reconexão; melhor fazer isolado |
| Botões do PC ficam ativos sem celular conectado | cosmético |
| Testar em Android, Zoom, PC limpo e microfone por cabo virtual | precisa de aparelho |

## Features propostas (cada uma pede spec aprovada)

1. ~~Pausar (celular e PC)~~ feito na 2.5.0.
2. ~~Tela escura no celular~~ feito na 2.5.0.
3. App na bandeja do Windows, iniciando junto se a pessoa quiser.
4. Aviso de versão nova no app.
5. Trocar o fundo por imagem (hoje só desfoca).
6. Lanterna e trava de foco/exposição, onde o navegador permitir.
7. Tirar foto/gravar no PC.
