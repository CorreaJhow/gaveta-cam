// Injetado na página do PC: desenha o <video> na placa de vídeo e entrega os pixels ao app.
;(() => {
  const canvas = new OffscreenCanvas(1280, 720)
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false })
  let shared // memória dividida com o C#
  let busy = false

  chrome.webview.addEventListener('sharedbufferreceived', (e) => (shared = new Uint8Array(e.getBuffer())))
  chrome.webview.addEventListener('message', () => (busy = false)) // o app já copiou o quadro

  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, 'in vec2 pos; in vec2 uv; out vec2 v; void main() { v = uv; gl_Position = vec4(pos, 0, 1); }'],
    [gl.FRAGMENT_SHADER, 'precision mediump float; in vec2 v; uniform sampler2D tex; uniform float bright; uniform float contrast; out vec4 color; void main() { color = vec4((min(texture(tex, v).rgb * bright, 1.0) - 0.5) * contrast + 0.5, 1); }'],
  ]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, '#version 300 es\n' + source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  gl.useProgram(program)
  const brightAt = gl.getUniformLocation(program, 'bright')
  const contrastAt = gl.getUniformLocation(program, 'contrast')
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  for (const [name, offset] of [['pos', 0], ['uv', 8]]) {
    const at = gl.getAttribLocation(program, name)
    gl.enableVertexAttribArray(at)
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 16, offset)
  }
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, name, value)

  setInterval(() => {
    const video = document.querySelector('video')
    if (!shared || busy || !video?.videoWidth || video.readyState < 2) return
    // os ajustes são os mesmos que o site aplica no vídeo
    const view = JSON.parse(video.dataset.view || '{}')
    const rot = ((view.rot ?? 0) * Math.PI) / 180
    const mirror = view.mirror ? -1 : 1
    const zoom = view.digital ?? 1
    const [W, H] = view.hd ? [1920, 1080] : [1280, 720]
    if (canvas.width !== W) [canvas.width, canvas.height] = [W, H]
    const cos = Math.round(Math.cos(rot)), sin = Math.round(Math.sin(rot))
    const [vw, vh] = [video.videoWidth, video.videoHeight]
    const scale = Math.min(W / (cos ? vw : vh), H / (cos ? vh : vw))

    // 4 cantos: gira no sentido horário, espelha na horizontal da tela e encaixa no quadro
    const corners = [[0, 0], [1, 0], [0, 1], [1, 1]].flatMap(([u, v]) => {
      const x = (u - 0.5) * vw, y = (v - 0.5) * vh
      const px = (mirror * (x * cos - y * sin) * scale * 2) / W
      const py = (-(x * sin + y * cos) * scale * 2) / H
      return [px * zoom - (view.x ?? 0) * (zoom - 1), py * zoom + (view.y ?? 0) * (zoom - 1), u, v]
    })
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(corners), gl.STREAM_DRAW)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video)
    gl.uniform1f(brightAt, view.bright ?? 1)
    gl.uniform1f(contrastAt, view.contrast ?? 1)
    gl.viewport(0, 0, W, H)
    gl.clearColor(0, 0, 0, 1)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    // readPixels devolve de baixo para cima, que é como o filtro lê
    gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, shared)

    window.gavetaQuadros = (window.gavetaQuadros ?? 0) + 1 // o teste mede o ritmo por aqui
    busy = true
    chrome.webview.postMessage(`${W}x${H}`)
  }, 1000 / 30)
})()
