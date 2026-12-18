---
version: alpha
name: "gaveta-cam"
colors:
  primary: "#2F5BFF"        # azul royal do logo: bloco de marca e botão no tema claro
  detail: "#D4F53C"         # lima do "CAM": botão sobre o azul e no tema escuro; nunca texto em fundo claro
  neutral: "#0B0F14"        # tinta: texto claro / fundo escuro
  navy: "#0B1A5C"           # selo e passo numerado do app
  white: "#FFFFFF"
  page-light: "#F2F3FF"
  surface-dark: "#121826"
  muted-light: "#3D4566"
  muted-dark: "#BCC3DD"
  line-light: "#CCD2F5"
  line-dark: "#2A3352"
  soft-light: "#E3E7FF"
typography:
  display: { fontFamily: "DM Serif Display", fontSize: 68px, fontWeight: 400, lineHeight: 1.02 }
  body: { fontFamily: "Instrument Sans Variable", fontSize: 17px, fontWeight: 400, lineHeight: 1.6 }
  mono: { fontFamily: "ui-monospace", fontSize: 13px, fontWeight: 600, lineHeight: 1.5 }
rounded:
  sm: 10px
  md: 18px
  full: 999px
spacing:
  md: 16px
  section: 112px
components:
  button-primary: { backgroundColor: "{colors.primary}", textColor: "{colors.white}", rounded: "{rounded.sm}" }
  button-on-brand: { backgroundColor: "{colors.detail}", textColor: "{colors.neutral}", rounded: "{rounded.sm}" }
---

# DESIGN.md — gaveta-cam

> Contrato visual da página inicial (Vercel). O app em `/app` usa os mesmos tokens de cor (`src/style.css`) e não muda com esta página.
> Criado em 18/12/2026, no redesign da landing.

## 1. Produto
- **O que é:** o celular parado na gaveta vira a webcam do PC, direto no navegador (WebRTC/PeerJS). Tem app para Windows (câmera virtual) e caminho pelo OBS. Open source (MIT), v2.5.0.
- **Quem visita:** gente sem webcam ou com webcam ruim, que chega pelo Instagram, LinkedIn ou GitHub do Jhow. Muitos pelo celular.
- **Ação principal:** "Usar agora" (abre `/app`). Segunda: baixar o app para Windows.
- **Porquê:** a página existe pra mostrar em 5 segundos que é o celular virando câmera do PC, sem conta e sem pagar, e levar pro `/app`.

## Marca (já existia: logo e app)
| Item | Decisão | De onde saiu |
|---|---|---|
| Conceito | **A gaveta**: o colchete aberto do logo é a gaveta, o celular sai de dentro dela | O próprio logo (moldura em "U" embaixo do nome) |
| Cores | Azul royal #2F5BFF chapado + lima #D4F53C | O logo. O degradê tinta→navy→royal da página antiga saiu: era o "azul de IA" |
| Tipografia | DM Serif Display (título) / Instrument Sans (texto) / mono do sistema (rótulo, arquivo, número) | O "GAVETA" do logo é uma serifa de alto contraste; Instrument Sans é sóbria e não é a Inter de sempre |
| Imagem | Só prints do próprio app com a câmera de teste do navegador (`docs/*.png`) | Nada de foto de casa ou de pessoa real |
| Voz | Direta, de quem resolve um problema chato. "Você" | Ver §9 |

## 2. Dials (1–10)
`VARIANCE 5  MOTION 3  DENSITY 5`
- V5: hero 6/6 com o produto num bloco azul; o resto alterna lista numerada, split com arquivo, lista de duas colunas, split de texto e bloco de marca.
- M3: um gesto na entrada e nada de animação de scroll. A página tem que abrir rápido no 4G.
- D5: tem passo a passo de instalação, 8 recursos, privacidade e limitações honestas. Precisa caber tudo sem virar parede.

## 3. Referências e momento assinatura
| Referência | Pego | Não pego |
|---|---|---|
| reincubate.com/camo | Celular e PC juntos no hero, mostrando o que acontece | O vídeo de lifestyle, os planos e o preço |
| cobalt.tools | Ferramenta grátis dita com calma, uma ação na cara | O monocromático quase sem marca |
| obsproject.com | O download com nome do arquivo, sistema e tamanho, sem enfeite | O cinza escuro genérico e os cards de notícia |

- **Momento assinatura (um só):** **a gaveta abre.** No hero, o print do celular sobe de dentro do colchete do logo (a gaveta) e, quando chega, o sinal tracejado em lima corre até o print do PC. CSS puro: `transform` em 700 ms e `stroke-dashoffset` 5 vezes (não é loop infinito).
- **Apoios (3):** sublinhado que engrossa no hover dos links; "+" do FAQ gira 45°; seta do botão anda 2 px no hover.
- `prefers-reduced-motion`: o celular já aparece fora da gaveta e o sinal fica parado.

## 4. Cor
| Token (`src/style.css`) | Claro | Escuro | Função |
|---|---|---|---|
| `--page` | #F2F3FF | #0B0F14 | fundo |
| `--surface` | #FFFFFF | #121826 | painel de download, privacidade, faixa de apoio |
| `--line` | #CCD2F5 | #2A3352 | hairline (profundidade sem sombra) |
| `--fg` | #0B0F14 | #FFFFFF | texto |
| `--muted` | #3D4566 | #BCC3DD | texto de apoio (≥ 7:1 nos dois) |
| `--accent` / `--btn` | #2F5BFF | #D4F53C | **UMA função:** a ação (Usar agora, baixar, café) e o número dos passos |
| bloco de marca | #2F5BFF chapado, texto #FFFFFF (5,2:1), botão lima com texto #0B0F14 | igual | hero e código aberto |

- Lima nunca é texto em fundo claro. Sobre o azul, lima só como fundo de botão.

## 5. Tipografia
- **Display:** DM Serif Display 400, entrelinha 1.02, tracking −0.01em. Só títulos (h1, h2).
- **Texto:** Instrument Sans (variável) 400/600.
- **Mono do sistema:** rótulos em caixa-alta, nome de arquivo, tamanho, número do passo.
- Escala (px): 13 · 15 · 17 · 20 · 26 · 40 · 56 · 68 (celular: h1 44).
- Fontes hospedadas pelo próprio site (`@fontsource`), por causa da CSP (`default-src 'self'`).

## 6. Espaço, grid e raios
- Base 4 px. Seções com 112 px no desktop e 72 px no celular. Largura máxima 72rem.
- Raios: 10 px em botão e painel, 18 px no bloco de marca, 999 px só em selo. Sombra nenhuma.

## 7. Movimento
- Ease `cubic-bezier(0.22, 1, 0.36, 1)`, 200–700 ms. Só `transform`, `opacity` e `stroke-dashoffset`.

## 8. Ícones e imagem
- Phosphor, peso regular (`@phosphor-icons/core`, SVG embutido no build). Ícone só onde ajuda a escanear: lista de recursos, botões e títulos de privacidade/limitações.
- Imagens: `public/landing/*.webp`, geradas de `docs/*.png` (PT e EN).

## 9. Voz
- Título: "Não tem webcam? Use o celular parado na gaveta." / "No webcam? Use the phone sitting in your drawer."
- Fatos só os que estão testados: Meet testado; Zoom e Android **não**. Limitações ditas sem maquiagem.
- Não usar: "revolucionário", emoji, contagem de usuário inventada, depoimento.

## 10. Faça / Não faça
- **Faça:** mostrar o print do app; "Usar agora" na primeira dobra; café visível no topo e numa faixa antes do rodapé.
- **Não faça:** degradê azul/roxo; sombra ou glow; três cards iguais; mockup falso; texto lima em fundo claro.

## 11. Registro de decisões
- 2026-12-18: landing refeita. Saiu o degradê tinta→navy→royal (cara de IA) e entrou o azul chapado do logo; título em serifa de alto contraste por causa do logo; gesto "a gaveta abre" no hero.
