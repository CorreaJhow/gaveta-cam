// Ponta a ponta: "celular" com câmera falsa -> PC e link do OBS, passando pelo broker real.
// Precisa de internet e do Chrome instalado (ou BROWSER=msedge). SITE=https://... testa o site publicado.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { createServer } from 'vite'

process.env.PORT = '5283'
const site = process.env.SITE?.replace(/\/?$/, '/')
const server = site ? null : await createServer()
await server?.listen()

const launch = (...args) => chromium.launch({ channel: process.env.BROWSER || 'chrome', args })
const fake = await launch('--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream')
// OBS é outro navegador: processo separado, sem localStorage do PC e sem ignorar certificado
const obsBrowser = await launch()
const errors = []

async function open(browser, url, options) {
  const page = await (await browser.newContext({ locale: 'pt-BR', ...options })).newPage()
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => m.text().includes('Content Security Policy') && errors.push(m.text()))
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
  const tls = { ignoreHTTPSErrors: !site } // publicado tem que ter certificado válido
  const pc = await open(fake, site ?? 'https://localhost:5283/', tls)
  const camUrl = await pc.locator('#cam').getAttribute('href')
  const obsUrl = await pc.locator('input').inputValue()
  if (site) {
    assert.ok(camUrl.startsWith(`${site}#cam=gvc-`), camUrl)
    assert.ok(obsUrl.startsWith(`${site}#obs=gvc-`), obsUrl)
  } else {
    assert.match(camUrl, /^https:\/\/(?!localhost|127\.)[\d.]+:5283\/#cam=gvc-[0-9a-f]{32}$/, 'QR aponta pro IP da rede')
    assert.match(obsUrl, /^http:\/\/127\.0\.0\.1:5284\/#obs=gvc-[0-9a-f]{32}$/)
  }

  const obs = await open(obsBrowser, obsUrl) // abre antes do celular: tem que esperar e conectar sozinho
  const cam = await open(fake, camUrl, tls)
  await cam.locator('#start').waitFor()
  await new Promise((r) => setTimeout(r, 3000))
  assert.equal(await cam.evaluate(() => document.querySelector('video').srcObject), null, 'sem toque, câmera desligada')
  assert.equal(await pc.evaluate(() => document.querySelector('video').srcObject), null, 'sem toque, nada chega no PC')
  console.log('ok - link novo só transmite depois do toque')
  await cam.locator('#start').click()
  await playing(pc, 'PC recebe o vídeo')
  await playing(obs, 'OBS recebe o vídeo')
  await pc.locator('#qr').waitFor({ state: 'hidden' })
  assert.equal(await pc.locator('input').isVisible(), false, 'link do OBS escondido')
  await pc.locator('#secrets').click()
  await new Promise((r) => setTimeout(r, 2500))
  assert.equal(await pc.locator('#qr').isVisible(), true, '"mostrar" não é desfeito sozinho')
  await pc.locator('#secrets').click()
  console.log('ok - QR e links somem com o vídeo e voltam no botão')

  const again = await cam.context().newPage() // mesmo navegador, link aberto de novo
  await again.goto(camUrl)
  await again.locator('#start').waitFor()
  assert.equal(await again.evaluate(() => document.querySelector('video').srcObject), null)
  await again.close()
  console.log('ok - abrir o link de novo pede o toque')
  await obs.waitForFunction(() => document.querySelector('[role=status]').textContent === '')

  await cam.locator('#flip').click()
  await playing(pc, 'segue após trocar de câmera')

  // girar pelo PC, espelhar pelo celular: vale nos três e sobrevive a reload
  const transformed = (page) =>
    page.waitForFunction(() => document.querySelector('video').style.transform.endsWith('scaleX(-1) rotate(90deg)'), null, { timeout: 40000 })
  await pc.locator('#rotate').click()
  await cam.locator('#mirror').click()
  for (const page of [pc, cam, obs]) await transformed(page)
  await obs.reload()
  await cam.reload()
  for (const page of [cam, obs, pc]) await transformed(page)
  const box = await obs.locator('video').boundingBox()
  assert.deepEqual([Math.round(box.width), Math.round(box.height)], Object.values(obs.viewportSize()), 'girado ainda cabe na tela')
  console.log('ok - girar/espelhar no PC, celular e OBS, persistindo após reload')
  await playing(obs, 'vídeo segue no OBS girado')

  await cam.reload()
  await new Promise((r) => setTimeout(r, 2000))
  await playing(pc, 'PC reconecta após recarregar o celular')
  await playing(obs, 'OBS reconecta após recarregar o celular')

  await pc.reload()
  await playing(pc, 'volta após recarregar o PC')
  assert.equal(await pc.locator('#qr').isVisible(), false, 'reload não reexibe o QR')
  assert.equal(await pc.locator('input').inputValue(), obsUrl, 'ID estável')

  pc.on('dialog', (d) => {
    if (d.type() === 'alert') errors.push(d.message())
    d.accept()
  })
  await pc.locator('#renew').click()
  await cam.getByText('Este link foi substituído').waitFor()
  await pc.waitForFunction((old) => document.querySelector('input') && document.querySelector('input').value !== old, obsUrl)
  assert.notEqual(await pc.locator('#cam').getAttribute('href'), camUrl)
  await cam.reload()
  await cam.getByText('Este link foi substituído').waitFor()
  await obs.getByText('Esperando o celular').waitFor({ timeout: 40000 })
  const cam2 = await open(fake, await pc.locator('#cam').getAttribute('href'), tls)
  await cam2.locator('#start').click()
  await playing(pc, 'novo link funciona; antigo desligado no celular e no OBS')
  await cam2.close()

  const denied = await open(obsBrowser, null, tls)
  await denied.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('', 'NotAllowedError'))
  })
  await denied.goto(camUrl)
  await denied.locator('#start').click()
  await denied.getByText('Permissão da câmera negada').waitFor()
  console.log('ok - permissão negada aparece na tela')

  await denied.goto(`${site ?? 'https://localhost:5283/'}#cam=abc`)
  await denied.getByText('Link inválido').waitFor()
  console.log('ok - link inválido aparece na tela')

  const english = await open(obsBrowser, site ?? 'https://localhost:5283/', { ...tls, locale: 'en-US' })
  await english.getByText('How to pair').waitFor()
  await english.locator('#lang').click()
  await english.getByText('Como parear').waitFor()
  console.log('ok - instruções em inglês e português')

  if (site) {
    const headers = (await fetch(site)).headers
    assert.match(headers.get('content-security-policy'), /frame-ancestors 'none'/)
    assert.equal(headers.get('x-content-type-options'), 'nosniff')
    assert.equal(headers.get('referrer-policy'), 'no-referrer')
    assert.equal(headers.get('permissions-policy'), 'camera=(self), microphone=()')
    console.log('ok - cabeçalhos de segurança')
  }

  assert.deepEqual(errors, [])
  console.log('TUDO OK')
} finally {
  await fake.close()
  await obsBrowser.close()
  await server?.close()
}
