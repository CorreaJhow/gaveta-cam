// Ajustes de imagem são só CSS em cada visor; o celular guarda a escolha e avisa todos
export const IMAGE_DEFAULTS = { zoom: 1, x: 0, y: 0, bright: 1, contrast: 1 }

const between = (v, min, max, fallback) => (Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback)

// o que chega pela rede ou do localStorage passa por aqui
export function parseView(v) {
  const zoom = between(v?.zoom, 1, 4, 1)
  return {
    rot: [90, 180, 270].includes(v?.rot) ? v.rot : 0,
    mirror: v?.mirror === true,
    hd: v?.hd === true,
    front: v?.front === true,
    paused: v?.paused === true,
    zoom,
    digital: between(v?.digital, 1, 4, zoom), // parte do zoom que a lente não fez
    x: between(v?.x, -1, 1, 0), // enquadramento: -1 esquerda/cima, 1 direita/baixo
    y: between(v?.y, -1, 1, 0),
    bright: between(v?.bright, 0.5, 1.5, 1),
    contrast: between(v?.contrast, 0.5, 1.5, 1),
  }
}

// o pai do vídeo precisa de VIEW_BOX; com 90/270 largura e altura trocam
export const VIEW_BOX = 'relative overflow-hidden [container-type:size]'
export const VIEW_VIDEO = 'absolute top-1/2 left-1/2 max-w-none object-contain'

export function applyView(video, view) {
  const { rot, mirror, digital, x, y, bright, contrast } = view
  video.dataset.view = JSON.stringify(view) // o app Windows lê daqui pra câmera virtual
  const sideways = rot % 180 !== 0
  video.style.width = sideways ? '100cqh' : '100cqw'
  video.style.height = sideways ? '100cqw' : '100cqh'
  const pan = (v) => -v * (digital - 1) * 50
  // scaleX vem antes pra espelhar na horizontal da tela, mesmo girado
  video.style.transform = `translate(-50%, -50%) translate(${pan(x)}cqw, ${pan(y)}cqh) scale(${digital}) scaleX(${mirror ? -1 : 1}) rotate(${rot}deg)`
  video.style.filter = bright === 1 && contrast === 1 ? '' : `brightness(${bright}) contrast(${contrast})`
}
