// Ponta a ponta: "celular" com câmera falsa -> PC e link do OBS, passando pelo broker real.
// Precisa de internet e do Chrome instalado (ou BROWSER=msedge).
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { createServer } from 'vite'

process.env.PORT = '5283'
const server = await createServer()
await server.listen()

const launch = (...args) => chromium.launch({ channel: process.env.BROWSER || 'chrome', args })
const fake = await launch('--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream')
// OBS é outro navegador: processo separado, sem localStorage do PC e sem ignorar certificado
const obsBrowser = await launch()
const errors = []

async function open(browser, url, options) {
  const page = await (await browser.newContext(options)).newPage()
  page.on('pageerror', (e) => errors.push(e.message))
  if (url) await page.goto(url)
  return page
}

// quadros avançando de verdade, não só um quadro congelado
async function playing(page, label) {
  await page.waitForFunction(() => document.querySelector('video')?.videoWidth > 0, null, { timeout: 40000 })
  const before = await page.evaluate(() => document.querySelector('video').getVideoPlaybackQuality().totalVideoFrames)
  await page.waitForFunction((n) => document.querySelector('video').getVideoPlaybackQuality().totalVideoFrames > n + 10, before, { timeout: 40000 })
  console.log('ok -', label)
}

try {
  const tls = { ignoreHTTPSErrors: true }
  const pc = await open(fake, 'https://localhost:5283/', tls)
  const camUrl = await pc.locator('#cam').getAttribute('href')
  const obsUrl = await pc.locator('input').inputValue()
  assert.match(camUrl, /^https:\/\/(?!localhost|127\.)[\d.]+:5283\/#cam=gvc-[0-9a-f]{32}$/, 'QR aponta pro IP da rede')
  assert.match(obsUrl, /^http:\/\/127\.0\.0\.1:5284\/#obs=gvc-[0-9a-f]{32}$/)

  const obs = await open(obsBrowser, obsUrl) // abre antes do celular: tem que esperar e conectar sozinho
  const cam = await open(fake, camUrl, tls)
  await playing(pc, 'PC recebe o vídeo (via IP da rede)')
  await playing(obs, 'OBS recebe o vídeo')
  await obs.waitForFunction(() => document.querySelector('[role=status]').textContent === '')

  await cam.locator('#flip').click()
  await playing(pc, 'segue após trocar de câmera')

  await cam.reload()
  await new Promise((r) => setTimeout(r, 2000))
  await playing(pc, 'PC reconecta após recarregar o celular')
  await playing(obs, 'OBS reconecta após recarregar o celular')

  await pc.reload()
  await playing(pc, 'volta após recarregar o PC')
  assert.equal(await pc.locator('input').inputValue(), obsUrl, 'ID estável')

  const denied = await open(obsBrowser, null, tls)
  await denied.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('', 'NotAllowedError'))
  })
  await denied.goto(camUrl)
  await denied.getByText('Permissão da câmera negada').waitFor()
  console.log('ok - permissão negada aparece na tela')

  await denied.goto('https://localhost:5283/#cam=abc')
  await denied.getByText('Link inválido').waitFor()
  console.log('ok - link inválido aparece na tela')

  assert.deepEqual(errors, [])
  console.log('TUDO OK')
} finally {
  await fake.close()
  await obsBrowser.close()
  await server.close()
}
