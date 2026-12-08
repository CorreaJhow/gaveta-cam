// Injetado na página do PC: desenha o <video> num canvas e entrega os pixels ao app.
;(() => {
  const W = 1280, H = 720
  const canvas = new OffscreenCanvas(W, H)
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  let shared // memória dividida com o C#
  let busy = false

  chrome.webview.addEventListener('sharedbufferreceived', (e) => (shared = new Uint8Array(e.getBuffer())))
  chrome.webview.addEventListener('message', () => (busy = false)) // o app já copiou o quadro

  setInterval(() => {
    const video = document.querySelector('video')
    if (!shared || busy || !video?.videoWidth || video.readyState < 2) return
    // girar/espelhar vêm do CSS que o site aplica no vídeo
    const rot = Number(/rotate\((\d+)deg\)/.exec(video.style.transform)?.[1] ?? 0)
    const mirror = video.style.transform.includes('scaleX(-1)')
    const [vw, vh] = rot % 180 ? [video.videoHeight, video.videoWidth] : [video.videoWidth, video.videoHeight]
    const scale = Math.min(W / vw, H / vh)

    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.imageSmoothingQuality = 'high'
    ctx.fillStyle = '#000'
    ctx.fillRect(0, 0, W, H)
    ctx.translate(W / 2, H / 2)
    ctx.scale(mirror ? -1 : 1, -1) // o -1 vertical é porque o filtro lê de baixo para cima
    ctx.rotate((rot * Math.PI) / 180)
    ctx.drawImage(video, (-video.videoWidth * scale) / 2, (-video.videoHeight * scale) / 2, video.videoWidth * scale, video.videoHeight * scale)

    shared.set(ctx.getImageData(0, 0, W, H).data)
    busy = true
    chrome.webview.postMessage('quadro')
  }, 1000 / 30)
})()
