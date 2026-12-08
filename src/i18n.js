const saved = localStorage.getItem('gaveta-cam-lang')
export const lang = saved ?? (navigator.language.startsWith('pt') ? 'pt' : 'en')
document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en'

// os dois textos ficam juntos no lugar de uso, sem arquivo de chaves
export const t = (pt, en) => (lang === 'pt' ? pt : en)

export function switchLanguage() {
  localStorage.setItem('gaveta-cam-lang', t('en', 'pt'))
  location.reload()
}
export const otherLanguage = t('English', 'Português')
