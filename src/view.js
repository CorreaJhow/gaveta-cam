// Girar/espelhar é só CSS em cada visor; o celular guarda a escolha e avisa todos
export const DEFAULT_VIEW = { rot: 0, mirror: false, hd: false }

// o que chega pela rede ou do localStorage passa por aqui
export const parseView = (v) => ({ rot: [90, 180, 270].includes(v?.rot) ? v.rot : 0, mirror: v?.mirror === true, hd: v?.hd === true })

// o pai do vídeo precisa de VIEW_BOX; com 90/270 largura e altura trocam
export const VIEW_BOX = 'relative overflow-hidden [container-type:size]'
export const VIEW_VIDEO = 'absolute top-1/2 left-1/2 max-w-none object-contain'

export function applyView(video, { rot, mirror, hd }) {
  video.dataset.hd = hd ? '1' : '' // o app Windows lê daqui o tamanho da câmera virtual
  const sideways = rot % 180 !== 0
  video.style.width = sideways ? '100cqh' : '100cqw'
  video.style.height = sideways ? '100cqw' : '100cqh'
  // scaleX vem antes pra espelhar na horizontal da tela, mesmo girado
  video.style.transform = `translate(-50%, -50%) scaleX(${mirror ? -1 : 1}) rotate(${rot}deg)`
}
