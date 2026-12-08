import { t } from './i18n.js'

// segue o sistema até a pessoa escolher; a escolha fica salva
const KEY = 'gaveta-cam-tema'
const system = matchMedia('(prefers-color-scheme: dark)')

export function theme() {
  const root = document.documentElement
  const apply = () => (root.dataset.theme = localStorage.getItem(KEY) ?? (system.matches ? 'dark' : 'light'))
  apply()
  system.addEventListener('change', apply)
  addEventListener('storage', (e) => e.key === KEY && apply())
  addEventListener('click', (e) => {
    if (!e.target.closest('[data-theme-toggle]')) return
    localStorage.setItem(KEY, root.dataset.theme === 'dark' ? 'light' : 'dark')
    apply()
  })
}

export const themeButton = () =>
  `<button data-theme-toggle type="button" class="underline"><span class="when-light">${t('Tema escuro', 'Dark theme')}</span><span class="when-dark">${t('Tema claro', 'Light theme')}</span></button>`
