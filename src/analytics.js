// Vercel Web Analytics (sem cookies). O ID de pareamento nunca pode sair daqui:
// não carrega se ele estiver na URL e todo evento sai sem query e sem fragmento.
export function analytics() {
  if (!import.meta.env.PROD || (location.search + location.hash).includes('gvc-')) return
  window.va = (...args) => (window.vaq ??= []).push(args)
  window.va('beforeSend', (event) => {
    const { origin, pathname } = new URL(event.url)
    return pathname.includes('gvc-') ? null : { ...event, url: origin + pathname }
  })
  const script = document.createElement('script')
  script.src = '/_vercel/insights/script.js'
  script.defer = true
  document.head.append(script)
}
