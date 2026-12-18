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
const obsBrowser = await launch('--autoplay-policy=no-user-gesture-required') // o OBS toca sem clique
const errors = []
const home = site ?? 'https://localhost:5283/'
const counted = [] // requisições de analytics: { from: tela que mandou, text: URL + corpo }

async function open(browser, url, options) {
  // o script da Vercel ignora navegador automatizado: finge ser comum pra ver o que ele mandaria
  const userAgent = `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${browser.version()} Safari/537.36`
  const context = await browser.newContext({ locale: 'pt-BR', userAgent, ...options })
  await context.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }))
  // a contagem para aqui: o teste lê o que sairia sem sujar as estatísticas
  await context.route('**/_vercel/insights/view', (route) => route.fulfill({ status: 200, body: '' }))
  context.on('request', (r) => r.url().includes('/_vercel/') && counted.push({ from: r.frame().url(), text: `${r.url()} ${r.postData() ?? ''}` }))
  const page = await context.newPage()
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => m.text().includes('Content Security Policy') && errors.push(m.text()))
  if (url) await page.goto(url)
  return page
}

// quadros avançando de verdade, não só um quadro congelado
async function playing(page, label) {
  await page.waitForFunction(() => document.querySelector('video')?.videoWidth > 0, null, { timeout: 40000 })
  const before = await page.evaluate(() => document.querySelector('video').getVideoPlaybackQuality().totalVideoFrames)
  await page.waitForFunction((n) => {
    const video = document.querySelector('video') // sem imagem o contador zera: não conta como tocando
    return video.videoWidth > 0 && Math.abs(video.getVideoPlaybackQuality().totalVideoFrames - n) > 10
  }, before, { timeout: 40000 })
  console.log('ok -', label)
}

try {
  const tls = { ignoreHTTPSErrors: !site } // publicado tem que ter certificado válido
  const pc = await open(fake, `${home}app`, tls)
  const camUrl = await pc.locator('#cam').getAttribute('href')
  const obsUrl = await pc.locator('input[readonly]').inputValue()
  if (site) {
    assert.ok(camUrl.startsWith(`${site}#cam=gvc-`), camUrl)
    assert.ok(obsUrl.startsWith(`${site}#obs=gvc-`), obsUrl)
  } else {
    assert.match(camUrl, /^https:\/\/(?!localhost|127\.)[\d.]+:5283\/#cam=gvc-[0-9a-f]{32}$/, 'QR aponta pro IP da rede')
    assert.match(obsUrl, /^http:\/\/127\.0\.0\.1:5284\/#obs=gvc-[0-9a-f]{32}$/)
  }

  const obs = await open(obsBrowser, obsUrl) // abre antes do celular: tem que esperar e conectar sozinho
  const cam = await open(fake, null, tls)
  await cam.addInitScript(() => {
    const real = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices)
    window.audioAsked = 0
    navigator.mediaDevices.getUserMedia = (c) => {
      if (c.audio) window.audioAsked++
      return real(c)
    }
  })
  await cam.goto(camUrl)
  await cam.locator('#start').waitFor()
  assert.equal(await cam.locator('#flip').isVisible(), false, 'antes do toque só o botão de ligar')
  await new Promise((r) => setTimeout(r, 3000))
  assert.equal(await cam.evaluate(() => document.querySelector('video').srcObject), null, 'sem toque, câmera desligada')
  assert.equal(await pc.evaluate(() => document.querySelector('video').srcObject), null, 'sem toque, nada chega no PC')
  console.log('ok - link novo só transmite depois do toque')
  await cam.locator('#start').click()
  await playing(pc, 'PC recebe o vídeo')
  assert.equal(await cam.evaluate(() => window.audioAsked), 0, 'ligar a câmera não pede microfone')
  await playing(obs, 'OBS recebe o vídeo')
  await pc.locator('#qr').waitFor({ state: 'hidden' })
  assert.equal(await pc.locator('input[readonly]').isVisible(), false, 'link do OBS escondido')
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
    page.waitForFunction(() => document.querySelector('video')?.style.transform.endsWith('scaleX(-1) rotate(90deg)'), null, { timeout: 40000 })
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
  await playing(pc, 'PC reconectado') // comando só chega com o canal de pé

  const width = (page, w) => page.waitForFunction((w) => document.querySelector('video').videoWidth === w, w, { timeout: 60000 })
  for (const [label, w] of [['1080p', 1920], ['720p', 1280]]) {
    await pc.locator('#quality').click()
    for (const page of [pc, obs]) await width(page, w)
    await pc.waitForFunction((label) => document.querySelector('#quality').textContent === label && /×[0-9]+ · [0-9]+ fps/.test(document.querySelector('#stats').textContent), label)
    await playing(pc, `${label} chega no PC e no OBS, com resolução e fps na tela`)
  }

  // zoom, enquadramento, brilho e contraste pelo PC: valem nos três e sobrevivem a reload
  const viewIs = (page, want) =>
    page.waitForFunction((want) => {
      const view = JSON.parse(document.querySelector('video').dataset.view || '{}')
      return Object.entries(want).every(([k, v]) => view[k] === v)
    }, want, { timeout: 60000 })
  const slide = (name, value) => pc.locator(`#adjust input[name=${name}]`).fill(String(value))
  await pc.locator('#adjust summary').click()
  assert.equal(await pc.locator('#adjust input[name=x]').isDisabled(), true, 'sem zoom não há o que mover')
  await slide('zoom', 2)
  await viewIs(pc, { zoom: 2 })
  const total = await cam.evaluate(() => {
    const lens = document.querySelector('video').srcObject.getVideoTracks()[0].getSettings().zoom
    return { lens: lens ?? null, digital: JSON.parse(document.querySelector('video').dataset.view).digital }
  })
  console.log('   zoom no celular:', JSON.stringify(total))
  await slide('x', 1)
  await slide('bright', 1.2)
  await slide('contrast', 0.8)
  const adjusted = { zoom: 2, digital: 2, x: 1, bright: 1.2, contrast: 0.8 }
  for (const page of [pc, cam, obs]) await viewIs(page, adjusted)
  assert.match(await obs.locator('video').getAttribute('style'), /scale\(2\).*brightness\(1\.2\) contrast\(0\.8\)/)
  await cam.reload()
  await new Promise((r) => setTimeout(r, 2000))
  await playing(pc, 'PC reconectado')
  for (const page of [pc, cam, obs]) await viewIs(page, adjusted)
  console.log('ok - zoom, enquadramento, brilho e contraste valem nos três e persistem')
  await pc.locator('#reset').click()
  for (const page of [pc, cam, obs]) await viewIs(page, { zoom: 1, digital: 1, x: 0, bright: 1, contrast: 1, rot: 90, mirror: true })
  console.log('ok - voltar ao padrão mantém girar e espelhar')

  // pausar: todos ficam pretos sem reconectar, a pausa sobrevive a recarregar o celular
  const brightness = (page) => page.evaluate(() => {
    const video = document.querySelector('video')
    const canvas = new OffscreenCanvas(32, 18)
    const ctx = canvas.getContext('2d')
    ctx.drawImage(video, 0, 0, 32, 18)
    return ctx.getImageData(0, 0, 32, 18).data.reduce((sum, v, i) => (i % 4 === 3 ? sum : sum + v), 0) / (32 * 18 * 3)
  })
  const until = async (page, dark) => {
    for (let i = 0; i < 60; i++) {
      if ((await brightness(page)) < 8 === dark) return
      await page.waitForTimeout(500)
    }
    assert.fail(dark ? 'não ficou preto' : 'a imagem não voltou')
  }
  await pc.locator('#pause').click()
  for (const page of [pc, obs]) await until(page, true)
  await cam.getByText('Pausado').waitFor()
  await cam.reload()
  await cam.getByText('Pausado').waitFor()
  await viewIs(pc, { paused: true })
  await playing(pc, 'pausado: quadros pretos seguem chegando, sem reconectar')
  await until(pc, true)
  await pc.locator('#flip').click()
  await viewIs(cam, { paused: true, front: false })
  await until(pc, true)
  await pc.locator('#flip').click() // volta pra frontal, que o resto do teste espera
  await viewIs(cam, { paused: true, front: true })
  await cam.locator('#pause').click()
  for (const page of [pc, obs]) await until(page, false)
  console.log('ok - pausar e retomar no PC e no celular, mesmo trocando de câmera')

  await cam.locator('#dim').click()
  await cam.locator('#dark').waitFor()
  await playing(pc, 'tela escura: o vídeo segue no PC')
  await cam.locator('#dark').click()
  await cam.locator('#dark').waitFor({ state: 'hidden' })

  const trackId = () => cam.evaluate(() => document.querySelector('video').srcObject.getVideoTracks()[0].id)
  const before = await trackId()
  await pc.locator('#flip').click()
  for (const page of [pc, cam, obs]) await viewIs(page, { front: false }) // a troca do começo ficou salva
  await cam.waitForFunction((id) => document.querySelector('video').srcObject?.getVideoTracks()[0].id !== id, before)
  await playing(pc, 'PC troca a câmera do celular e o vídeo segue')

  await cam.reload()
  await new Promise((r) => setTimeout(r, 2000))
  await playing(pc, 'PC reconecta após recarregar o celular')
  await playing(obs, 'OBS reconecta após recarregar o celular')

  await pc.reload()
  await playing(pc, 'volta após recarregar o PC')
  assert.equal(await pc.locator('#qr').isVisible(), false, 'reload não reexibe o QR')
  assert.equal(await pc.locator('input[readonly]').inputValue(), obsUrl, 'ID estável')

  pc.on('dialog', (d) => {
    if (d.type() === 'alert') errors.push(d.message())
    d.accept()
  })
  await pc.locator('#renew').click()
  await cam.getByText('Este link foi substituído').waitFor()
  await pc.waitForFunction((old) => document.querySelector('input[readonly]') && document.querySelector('input[readonly]').value !== old, obsUrl)
  assert.notEqual(await pc.locator('#cam').getAttribute('href'), camUrl)
  await cam.reload()
  await cam.getByText('Este link foi substituído').waitFor()
  await obs.getByText('Esperando o celular').waitFor({ timeout: 40000 })
  const cam2 = await open(fake, await pc.locator('#cam').getAttribute('href'), tls)
  await cam2.locator('#start').click()
  await playing(pc, 'novo link funciona; antigo desligado no celular e no OBS')
  await cam2.close()

  // revogar no meio de uma troca de câmera: nada pode ficar ligado
  const slow = await open(fake, null, tls)
  await slow.addInitScript(() => {
    const real = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices)
    window.tracks = []
    navigator.mediaDevices.getUserMedia = async (c) => {
      if (window.tracks.length) await new Promise((r) => setTimeout(r, 4000))
      const stream = await real(c)
      window.tracks.push(...stream.getTracks())
      return stream
    }
  })
  const link = await pc.locator('#cam').getAttribute('href')
  await slow.goto(link)
  await slow.locator('#start').click()
  await playing(pc, 'celular lento conectado')
  await slow.locator('#flip').click()
  await slow.locator('#dim').click()
  await pc.locator('#renew').click()
  await slow.getByText('Este link foi substituído').waitFor()
  await slow.waitForFunction(() => window.tracks.length === 2 && window.tracks.every((t) => t.readyState === 'ended'), null, { timeout: 15000 })
  assert.equal(await slow.locator('#controls').isVisible(), false)
  assert.equal(await slow.locator('#dark').isVisible(), false, 'revogado: a tela escura sai')
  await pc.waitForFunction((old) => document.querySelector('#cam')?.href && document.querySelector('#cam').href !== old, link)
  console.log('ok - revogar durante a troca de câmera não deixa a câmera ligada')
  await slow.close()

  // celular deitado e preferência estragada no navegador
  const lying = await open(fake, null, { ...tls, viewport: { width: 844, height: 390 } })
  await lying.addInitScript(() => localStorage.setItem('gaveta-cam-view', '{estragado'))
  await lying.goto(await pc.locator('#cam').getAttribute('href'))
  await lying.locator('#start').click()
  await playing(pc, 'preferência estragada não derruba a página do celular')
  assert.ok((await lying.locator('video').evaluate((v) => v.parentElement.clientHeight)) > 300, 'deitado, o vídeo ocupa a altura')
  if (process.env.PRINTS) await lying.screenshot({ path: `${process.env.PRINTS}/deitado.png` })
  console.log('ok - deitado, vídeo e botões ficam lado a lado')
  await lying.close()
  await pc.waitForFunction(() => !document.querySelector('video').srcObject, null, { timeout: 40000 })
  await pc.locator('#empty').waitFor()
  console.log('ok - celular saiu: o PC limpa o último quadro')

  // áudio: desligado por padrão, liga e desliga só no celular, sem mexer no vídeo
  const mic = await open(fake, await pc.locator('#cam').getAttribute('href'), tls)
  await mic.addInitScript(() => {
    const real = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices)
    window.mics = []
    navigator.mediaDevices.getUserMedia = async (c) => {
      const stream = await real(c)
      if (c.audio) window.mics.push(...stream.getAudioTracks())
      return stream
    }
  })
  await mic.reload()
  const obs2 = await open(obsBrowser, await pc.locator('input[readonly]').inputValue())
  await mic.locator('#start').click()
  await playing(pc, 'vídeo sem microfone')
  assert.equal(await mic.evaluate(() => window.mics.length), 0, 'nenhum pedido de microfone')
  assert.equal(await pc.locator('#sound').isVisible(), false)

  const hearing = (page) => page.waitForFunction(() => {
    const audio = document.querySelector('audio')
    return audio.srcObject?.getAudioTracks().length === 1 && !audio.paused && audio.currentTime > 0.5
  }, null, { timeout: 40000 })
  await mic.locator('#mic').click()
  await mic.getByText('Microfone ligado').waitFor()
  await pc.locator('#sound').waitFor()
  await hearing(obs2)
  assert.equal(await pc.locator('#output').inputValue(), 'off', 'PC não toca sem escolher')
  assert.equal(await pc.evaluate(() => document.querySelector('audio').paused), true)
  await pc.locator('#output').selectOption('default')
  await hearing(pc)
  await playing(pc, 'microfone ligado: som no PC e no OBS, vídeo segue')
  await pc.locator('#outputs').click()
  await pc.waitForFunction(() => document.querySelector('#output').options.length > 2)
  const other = await pc.evaluate(() => document.querySelector('#output').options[2].value)
  await pc.locator('#output').selectOption(other)
  await hearing(pc)
  await pc.waitForFunction((id) => document.querySelector('audio').sinkId === id, other, { timeout: 10000 })
  console.log('ok - PC toca na saída escolhida')

  await mic.locator('#pause').click()
  await mic.waitForFunction(() => window.mics.every((t) => !t.enabled))
  await mic.locator('#pause').click()
  await mic.waitForFunction(() => window.mics.every((t) => t.enabled))
  console.log('ok - pausar também cala o microfone')

  await mic.locator('#mic').click()
  await pc.locator('#sound').waitFor({ state: 'hidden' })
  await obs2.waitForFunction(() => !document.querySelector('audio').srcObject)
  assert.deepEqual(await mic.evaluate(() => window.mics.map((t) => t.readyState)), ['ended'])
  await playing(pc, 'microfone desligado: faixa encerrada e vídeo segue')
  await mic.close()
  await obs2.close()

  const denied = await open(obsBrowser, null, tls)
  await denied.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('', 'NotAllowedError'))
  })
  await denied.goto(camUrl)
  await denied.locator('#start').click()
  await denied.getByText('Permissão da câmera negada').waitFor()
  console.log('ok - permissão negada aparece na tela')

  await denied.goto(`${home}#cam=abc`)
  await denied.getByText('Link inválido').waitFor()
  console.log('ok - link inválido aparece na tela')

  const english = await open(obsBrowser, home, { ...tls, locale: 'en-US' })
  await english.getByRole('heading', { name: 'No webcam? Use the phone sitting in your drawer.' }).waitFor()
  assert.equal(await english.locator('#qr').count(), 0, 'página inicial não tem QR')
  // tema: segue o sistema, o botão troca e a escolha fica salva
  const theme = () => english.evaluate(() => document.documentElement.dataset.theme)
  await english.emulateMedia({ colorScheme: 'dark' })
  await english.waitForFunction(() => document.documentElement.dataset.theme === 'dark')
  await english.locator('[data-theme-toggle]').click()
  assert.equal(await theme(), 'light')
  await english.reload()
  assert.equal(await theme(), 'light')
  assert.equal(await obs.evaluate(() => document.documentElement.dataset.theme), undefined, 'OBS segue transparente')
  await english.locator('#lang').click()
  await english.getByRole('heading', { name: 'Não tem webcam? Use o celular parado na gaveta.' }).waitFor()
  assert.ok((await english.locator('a[href="https://github.com/CorreaJhow/gaveta-cam"]').count()) >= 1)
  await english.locator('a[href="#como"]').first().click()
  assert.equal(new URL(english.url()).hash, '#como')
  await english.locator('#use').click()
  await english.locator('#qr svg').waitFor()
  assert.equal(new URL(english.url()).pathname, '/app')
  assert.equal(await english.locator('details[open]').count(), 0, 'texto longo começa recolhido')
  console.log('ok - página inicial em dois idiomas leva à tela de uso')

  if (site) {
    const headers = (await fetch(site)).headers
    assert.match(headers.get('content-security-policy'), /frame-ancestors 'none'/)
    assert.equal(headers.get('x-content-type-options'), 'nosniff')
    assert.equal(headers.get('referrer-policy'), 'no-referrer')
    assert.equal(headers.get('permissions-policy'), 'camera=(self), microphone=(self)')
    console.log('ok - cabeçalhos de segurança')

    // query e fragmento têm que sair do que é contado
    await english.goto(`${home}app?segredo=1#outro`)
    await english.waitForTimeout(4000)
    const views = counted.filter((r) => r.text.includes('/view'))
    assert.ok(views.length >= 2, 'visitas sendo contadas')
    assert.deepEqual(counted.filter((r) => /gvc-|segredo|#outro/.test(r.text.slice(r.text.indexOf(' ')))), [], 'corpo sem ID, query ou fragmento')
    assert.deepEqual(counted.filter((r) => r.text.includes('gvc-')), [])
    assert.deepEqual(counted.filter((r) => /#(cam|obs)=/.test(r.from)), [], 'câmera e OBS não são medidos')
    console.log(`ok - analytics: ${views.length} visitas, nenhuma com o ID`)
  }

  assert.deepEqual(errors, [])
  console.log('TUDO OK')
} finally {
  await fake.close()
  await obsBrowser.close()
  await server?.close()
}
