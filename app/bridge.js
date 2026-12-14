// Injetado na página do PC: desenha o <video> na placa de vídeo e entrega os pixels ao app.
;(() => {
  window.gavetaDesfoque = true // o site só mostra o botão de desfoque em app que sabe desfocar
  const canvas = document.createElement('canvas') // com desfoque ligado, vira a prévia na tela
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:contain'
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false })
  let shared // memória dividida com o C#
  let busy = false
  let idle = false // nenhum programa lendo a câmera
  let sentAt = 0
  let size = '' // tamanho do último quadro enviado

  chrome.webview.addEventListener('sharedbufferreceived', (e) => (shared = new Uint8Array(e.getBuffer())))
  // o app já copiou o quadro e diz se tem alguém lendo
  chrome.webview.addEventListener('message', (e) => {
    busy = false
    idle = e.data === 'parada'
  })
  // driver de vídeo reiniciou: recomeça a página em vez de ficar com a câmera parada
  canvas.addEventListener('webglcontextlost', () => location.reload())

  const compile = (fragment) => {
    const program = gl.createProgram()
    for (const [type, source] of [
      [gl.VERTEX_SHADER, 'layout(location=0) in vec2 pos; layout(location=1) in vec2 uv; out vec2 v; void main() { v = uv; gl_Position = vec4(pos, 0, 1); }'],
      [gl.FRAGMENT_SHADER, 'precision mediump float; in vec2 v; out vec4 color; ' + fragment],
    ]) {
      const shader = gl.createShader(type)
      gl.shaderSource(shader, '#version 300 es\n' + source)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
    }
    gl.linkProgram(program)
    return program
  }
  // quadro final: fundo borrado onde a máscara não vê pessoa, depois brilho e contraste
  const paint = compile(`uniform sampler2D tex; uniform sampler2D soft; uniform sampler2D mask; uniform bool blur; uniform float bright; uniform float contrast;
    void main() {
      vec3 c = texture(tex, v).rgb;
      if (blur) c = mix(texture(soft, v).rgb, c, smoothstep(0.3, 0.7, texture(mask, v).r));
      color = vec4((min(c * bright, 1.0) - 0.5) * contrast + 0.5, 1);
    }`)
  // uma passada de desfoque numa direção
  const smear = compile(`uniform sampler2D tex; uniform vec2 step;
    void main() {
      vec3 c = texture(tex, v).rgb * 0.227;
      float w[4] = float[](0.195, 0.122, 0.054, 0.016);
      for (int i = 0; i < 4; i++) c += (texture(tex, v + step * float(i + 1)).rgb + texture(tex, v - step * float(i + 1)).rgb) * w[i];
      color = vec4(c, 1);
    }`)
  const uniform = Object.fromEntries(['soft', 'mask', 'blur', 'bright', 'contrast'].map((n) => [n, gl.getUniformLocation(paint, n)]))
  const stepAt = gl.getUniformLocation(smear, 'step')
  gl.useProgram(paint)
  gl.uniform1i(uniform.soft, 1)
  gl.uniform1i(uniform.mask, 2)

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  for (const [at, offset] of [[0, 0], [1, 8]]) {
    gl.enableVertexAttribArray(at)
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 16, offset)
  }
  const draw = (corners) => {
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(corners), gl.STREAM_DRAW)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }
  const texture = (unit) => {
    const t = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, t)
    for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, name, value)
    return t
  }
  const frameTex = texture(0)
  const maskTex = texture(2)
  const small = [texture(1), texture(1)].map((tex) => ({ tex, fbo: gl.createFramebuffer() }))
  let smallSize = ''

  // máscara de um ponto "é fundo": até a segmentação carregar (ou se falhar), borra tudo
  let maskPixels = new Uint8Array(1)
  const putMask = (data, width, height) => {
    gl.activeTexture(gl.TEXTURE2)
    gl.bindTexture(gl.TEXTURE_2D, maskTex)
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, width, height, 0, gl.RED, gl.UNSIGNED_BYTE, data)
  }
  putMask(maskPixels, 1, 1)

  // MediaPipe só é carregado quando alguém liga o desfoque; os arquivos vêm de dentro do app
  let segmenter, loading
  async function load() {
    const base = location.origin + '/_gaveta'
    const { FilesetResolver, ImageSegmenter } = await import(base + '/vision_bundle.mjs')
    segmenter = await ImageSegmenter.createFromOptions(await FilesetResolver.forVisionTasks(base), {
      baseOptions: { modelAssetPath: base + '/selfie_segmenter_landscape.tflite', delegate: 'GPU' },
      runningMode: 'VIDEO',
      outputConfidenceMasks: true,
      outputCategoryMask: false,
    })
  }

  function blurFrame(video) {
    loading ??= load().catch((error) => {
      console.error(error)
      document.dispatchEvent(new Event('gaveta-desfoque-falhou'))
    })
    segmenter?.segmentForVideo(video, performance.now(), (result) => {
      const [person] = result.confidenceMasks
      const data = person.getAsFloat32Array()
      if (maskPixels.length !== data.length) maskPixels = new Uint8Array(data.length)
      for (let i = 0; i < data.length; i++) maskPixels[i] = data[i] * 255
      putMask(maskPixels, person.width, person.height)
    })

    // borra uma cópia pequena do quadro (320 px no lado maior): barato e bem suave
    const k = 320 / Math.max(video.videoWidth, video.videoHeight)
    const [w, h] = [Math.round(video.videoWidth * k), Math.round(video.videoHeight * k)]
    if (smallSize !== `${w}x${h}`) {
      smallSize = `${w}x${h}`
      for (const { tex, fbo } of small) {
        gl.activeTexture(gl.TEXTURE1)
        gl.bindTexture(gl.TEXTURE_2D, tex)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)
      }
    }
    gl.useProgram(smear)
    gl.viewport(0, 0, w, h)
    gl.activeTexture(gl.TEXTURE0)
    const full = [-1, -1, 0, 0, 1, -1, 1, 0, -1, 1, 0, 1, 1, 1, 1, 1]
    let source = frameTex
    for (const [i, dx, dy] of [[0, 1, 0], [1, 0, 1], [0, 2, 0], [1, 0, 2], [0, 1, 0], [1, 0, 1]]) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, small[i].fbo)
      gl.bindTexture(gl.TEXTURE_2D, source)
      gl.uniform2f(stepAt, (dx * 1.5) / w, (dy * 1.5) / h)
      draw(full)
      source = small[i].tex
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.bindTexture(gl.TEXTURE_2D, frameTex)
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, source)
  }

  const send = () => {
    sentAt = performance.now()
    busy = true
    chrome.webview.postMessage(size)
  }

  setInterval(() => {
    const video = document.querySelector('video')
    const blur = video?.dataset.blur === '1'
    if (!blur) canvas.remove()
    // sem leitor, 2 quadros por segundo bastam pra ele receber o primeiro a tempo;
    // com desfoque o quadro também é a prévia da tela, então segue em ritmo cheio
    if (!shared || busy || (idle && !blur && performance.now() - sentAt < 500)) return
    if (!video?.srcObject) {
      // o celular saiu: manda preto em vez de deixar a câmera sem sinal
      if (!size) return
      shared.fill(0)
      return send()
    }
    if (!video.videoWidth || video.readyState < 2) return
    // os ajustes são os mesmos que o site aplica no vídeo
    const view = JSON.parse(video.dataset.view || '{}')
    const rot = ((view.rot ?? 0) * Math.PI) / 180
    const mirror = view.mirror ? -1 : 1
    const zoom = view.digital ?? 1
    const [W, H] = view.hd ? [1920, 1080] : [1280, 720]
    if (canvas.width !== W || canvas.height !== H) [canvas.width, canvas.height] = [W, H]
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
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, frameTex)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video)
    if (blur) blurFrame(video)

    gl.useProgram(paint)
    gl.uniform1i(uniform.blur, blur)
    gl.uniform1f(uniform.bright, view.bright ?? 1)
    gl.uniform1f(uniform.contrast, view.contrast ?? 1)
    gl.viewport(0, 0, W, H)
    gl.clearColor(0, 0, 0, 1)
    gl.clear(gl.COLOR_BUFFER_BIT)
    draw(corners)
    // readPixels devolve de baixo para cima, que é como o filtro lê
    gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, shared)
    if (blur && canvas.parentNode !== video.parentNode) video.after(canvas)

    window.gavetaQuadros = (window.gavetaQuadros ?? 0) + 1 // o teste mede o ritmo por aqui
    size = `${W}x${H}`
    send()
  }, 1000 / 30)
})()
