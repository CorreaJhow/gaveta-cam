// App Windows de ponta a ponta. Precisa do filtro "Gaveta Cam" registrado, do app compilado e de internet.
// node test/app.mjs           -> prova da câmera com quadros de teste
// node test/app.mjs celular   -> app + celular falso + um "Meet" lendo a câmera virtual
import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
import { createServer } from 'vite'

const exe = fileURLToPath(new URL('../app/bin/Release/net10.0-windows/GavetaCam.exe', import.meta.url))
const phone = process.argv[2] === 'celular'
// por padrão testa o código local; SITE=https://.../app testa o publicado
process.env.PORT = '5483'
// com os mesmos cabeçalhos do site publicado: o desfoque tem que passar pela política de segurança
const headers = Object.fromEntries(JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url))).headers[0].headers.map((h) => [h.key, h.value]))
const server = phone && !process.env.SITE ? await createServer({ server: { headers } }) : null
await server?.listen()
const start = () =>
  spawn(exe, phone ? [] : ['--teste'], {
    env: { ...process.env, GAVETA_URL: process.env.SITE ?? 'http://127.0.0.1:5484/app', WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: '--remote-debugging-port=9339' },
  })
let app = start()
// NAVEGADOR=caminho/do/opera.exe troca só o "Meet" (o celular falso continua no Chrome)
const launch = (...args) => chromium.launch({ channel: process.env.BROWSER || 'chrome', args })
const launchMeet = (...args) => (process.env.NAVEGADOR ? chromium.launch({ executablePath: process.env.NAVEGADOR, headless: false, args }) : launch(...args))
const browsers = []
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

// outro navegador abre a câmera virtual como o Meet faria
async function meet() {
  const browser = await launchMeet('--use-fake-ui-for-media-stream')
  browsers.push(browser)
  const page = await browser.newPage()
  await page.route('https://meet.test/', (r) => r.fulfill({ contentType: 'text/html', body: '<video muted autoplay></video>' }))
  await page.goto('https://meet.test/')
  const labels = await page.evaluate(async () => {
    ;(await navigator.mediaDevices.getUserMedia({ video: true })).getTracks().forEach((t) => t.stop())
    return (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'videoinput').map((d) => d.label)
  })
  assert.ok(labels.some((l) => l.startsWith('Gaveta Cam')), `câmeras: ${labels}`)
  await page.evaluate(async () => {
    const device = (await navigator.mediaDevices.enumerateDevices()).find((d) => d.label.startsWith('Gaveta Cam'))
    const video = document.querySelector('video')
    video.srcObject = await navigator.mediaDevices.getUserMedia({ video: { deviceId: { exact: device.deviceId }, width: 1280, height: 720 } })
    await video.play()
  })
  return page
}

// cores em pontos do quadro (frações de largura e altura)
const sample = (page, points) =>
  page.evaluate((points) => {
    const video = document.querySelector('video')
    const canvas = new OffscreenCanvas(video.videoWidth, video.videoHeight)
    const ctx = canvas.getContext('2d')
    ctx.drawImage(video, 0, 0)
    return points.map(([x, y]) => [...ctx.getImageData(x * (canvas.width - 1), y * (canvas.height - 1), 1, 1).data.slice(0, 3)])
  }, points)

const shot = (page, name) => process.env.PRINTS && page.screenshot({ path: `${process.env.PRINTS}/${name}.png` })

try {
  if (!phone) {
    const page = await meet()
    await wait(2000)
    const [top, bottom, left] = await sample(page, [[0.9, 0.1], [0.9, 0.9], [0.05, 0.5]])
    assert.ok(top[0] > 200 && top[2] < 60, `topo vermelho: ${top}`)
    assert.ok(bottom[2] > 200 && bottom[0] < 60, `base azul: ${bottom}`)
    assert.ok(left[1] > 200 && left[0] < 60, `verde à esquerda: ${left}`)
    await shot(page, 'teste')
    console.log('ok - "Gaveta Cam" aparece no navegador, com cor e orientação certas')
  } else {
    const openApp = async () => {
      for (let n = 0; ; n++) {
        try {
          const webview = await chromium.connectOverCDP('http://127.0.0.1:9339')
          const page = webview.contexts()[0].pages()[0]
          return [page, await page.locator('#cam').getAttribute('href', { timeout: 30000 })]
        } catch (e) {
          if (n > 20) throw e
          await wait(500)
        }
      }
    }
    const [, first] = await openApp()
    await wait(2000) // tempo do WebView2 gravar o link em disco
    app.kill()
    await wait(2000)
    app = start()
    const [pc, camUrl] = await openApp()
    assert.equal(camUrl, first, 'reabrir mantém o link')
    console.log('ok - reabrir o app mantém o mesmo link')

    const fake = await launch('--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream')
    browsers.push(fake)
    const cam = await (await fake.newContext({ locale: 'pt-BR', ignoreHTTPSErrors: true })).newPage()
    // câmera do celular: metade esquerda vermelha, direita azul e uma barra branca andando
    await cam.addInitScript(() => {
      navigator.mediaDevices.getUserMedia = async ({ video }) => {
        const [w, h] = [video.width.ideal, video.height.ideal]
        const canvas = Object.assign(document.createElement("canvas"), { width: w, height: h })
        const ctx = canvas.getContext("2d")
        let n = 0
        setInterval(() => {
          ctx.setTransform(w / 1280, 0, 0, h / 720, 0, 0)
          ctx.fillStyle = "#f00"
          ctx.fillRect(0, 0, 640, 720)
          ctx.fillStyle = "#00f"
          ctx.fillRect(640, 0, 640, 720)
          ctx.fillStyle = "#fff"
          ctx.fillRect((n += 16) % 1280, 340, 40, 40)
        }, 33)
        return canvas.captureStream(30)
      }
    })
    await cam.goto(camUrl)
    await cam.locator('#start').click()
    await pc.waitForFunction(() => document.querySelector('video')?.videoWidth > 0, null, { timeout: 40000 })

    let page = await meet()
    await wait(3000)
    // espera a câmera virtual mostrar as cores esperadas em dois pontos
    const colors = async (label, points, expected) => {
      let got
      for (let i = 0; i < 40; i++) {
        got = (await sample(page, points)).map(([r, g, b]) => (r > 180 && b < 80 ? "vermelho" : b > 180 && r < 80 ? "azul" : r + g + b < 60 ? "preto" : "outra"))
        if (got.join() === expected.join()) return console.log("ok -", label)
        await wait(500)
      }
      assert.fail(label + ": " + got)
    }
    const sides = [[0.2, 0.3], [0.8, 0.3]]
    await colors("vídeo do celular chega na Gaveta Cam", sides, ["vermelho", "azul"])
    await shot(page, "celular")
    const bar = Array.from({ length: 40 }, (_, i) => [i / 39, 0.5])
    const before = await sample(page, bar)
    await wait(500)
    assert.notDeepEqual(await sample(page, bar), before, "quadros avançando")
    // na call o app fica minimizado: os quadros têm que continuar
    execFileSync("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", fileURLToPath(new URL("./minimizar.ps1", import.meta.url)), "-Id", String(app.pid)])
    await wait(5000)
    const minimized = await sample(page, bar)
    await wait(500)
    assert.notDeepEqual(await sample(page, bar), minimized, "quadros com o app minimizado")
    console.log("ok - segue enviando com o app minimizado")
    await pc.locator("#mirror").evaluate((b) => b.click())
    await colors("espelhar vale na câmera virtual", sides, ["azul", "vermelho"])
    await pc.locator("#mirror").evaluate((b) => b.click())
    await pc.locator("#rotate").evaluate((b) => b.click())
    await colors("girar vale na câmera virtual", [[0.5, 0.2], [0.5, 0.8]], ["vermelho", "azul"])
    await colors("girado fica em pé, com faixas pretas", sides, ["preto", "preto"])
    await shot(page, "girado")
    await pc.locator("#rotate").evaluate((b) => b.click())
    await pc.locator("#rotate").evaluate((b) => b.click())
    await pc.locator("#rotate").evaluate((b) => b.click()) // volta a 0: a escolha fica salva no celular

    const slide = (name, value) =>
      pc.locator(`#adjust input[name=${name}]`).evaluate((input, value) => {
        input.value = value
        input.dispatchEvent(new Event("input"))
      }, String(value))
    await slide("zoom", 2)
    await slide("x", 1)
    await colors("zoom e enquadramento à direita valem na câmera virtual", sides, ["azul", "azul"])
    await slide("x", -1)
    await colors("enquadramento à esquerda", sides, ["vermelho", "vermelho"])
    await slide("bright", 0.5)
    await colors("brilho vale na câmera virtual", sides, ["outra", "outra"])
    await pc.locator("#reset").evaluate((b) => b.click())
    await colors("voltar ao padrão na câmera virtual", sides, ["vermelho", "azul"])

    // desfoque: sem ninguém na imagem tudo é fundo, então a divisa vermelho/azul se mistura
    const edge = [[0.495, 0.3]]
    // a escolha fica salva entre rodadas: começa sempre desligado
    await pc.locator("#blur").evaluate((b) => b.ariaPressed === "true" && b.click())
    await colors("sem desfoque a divisa é nítida", edge, ["vermelho"])
    await pc.locator("#blur").evaluate((b) => b.click())
    await colors("desfoque vale na câmera virtual", edge, ["outra"])
    await wait(5000)
    const startBlur = await pc.evaluate(() => window.gavetaQuadros)
    await wait(10000)
    const blurFps = ((await pc.evaluate(() => window.gavetaQuadros)) - startBlur) / 10
    assert.ok(blurFps >= 24, "fps com desfoque: " + blurFps)
    assert.equal(await pc.locator("#blurnote").textContent(), "", "segmentação carregou")
    assert.ok(await pc.evaluate(() => performance.getEntriesByType("resource").some((r) => r.name.endsWith(".wasm"))), "MediaPipe foi usado")
    console.log(`ok - 720p com desfoque: ${blurFps.toFixed(1)} fps`)
    await shot(page, "desfoque")
    await pc.locator("#blur").evaluate((b) => b.click())
    await colors("desligar o desfoque volta ao normal", edge, ["vermelho"])

    // ritmo de quadros que o app entrega à câmera, nas duas qualidades
    for (const [width, height] of [[1280, 720], [1920, 1080]]) {
      if (height === 1080) await pc.locator("#quality").evaluate((b) => b.click())
      await pc.waitForFunction(([w]) => document.querySelector("video").videoWidth === w, [width], { timeout: 60000 })
      await wait(5000)
      const start = await pc.evaluate(() => window.gavetaQuadros)
      await wait(10000)
      const fps = ((await pc.evaluate(() => window.gavetaQuadros)) - start) / 10
      console.log(`ok - ${height}p: ${fps.toFixed(1)} fps na câmera virtual; tela diz "${await pc.locator("#stats").textContent()}"`)
      await colors(`imagem certa em ${height}p`, sides, ["vermelho", "azul"])
    }
    await pc.locator("#quality").evaluate((b) => b.click()) // deixa em 720p

    await pc.locator("#pause").evaluate((b) => b.click())
    await colors("pausar deixa a câmera virtual preta", sides, ["preto", "preto"])
    await pc.locator("#pause").evaluate((b) => b.click())
    await colors("retomar volta a imagem", sides, ["vermelho", "azul"])

    await page.close() // ninguém lendo: o app desacelera
    await wait(5000)
    const idle = await pc.evaluate(() => window.gavetaQuadros)
    await wait(5000)
    const sent = (await pc.evaluate(() => window.gavetaQuadros)) - idle
    assert.ok(sent > 0 && sent <= 15, "quadros em 5 s sem leitor: " + sent)
    console.log("ok - sem programa lendo, o app desacelera")

    page = await meet()
    await colors("abriu de novo: a imagem volta", sides, ["vermelho", "azul"])
    await cam.close()
    await colors("celular saiu: a câmera virtual fica preta", sides, ["preto", "preto"])
  }
} finally {
  await Promise.all(browsers.map((b) => b.close()))
  app.kill()
  await server?.close()
}
process.exit(0)
