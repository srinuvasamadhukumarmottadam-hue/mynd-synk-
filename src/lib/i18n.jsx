import { createContext, useContext, useEffect, useState } from 'react'

const LANG_KEY = 'mindsync:lang'
const LanguageContext = createContext(null)

function readInitialLang() {
  try {
    const saved = localStorage.getItem(LANG_KEY)
    if (saved === 'en' || saved === 'te') return saved
  } catch { /* storage can be unavailable */ }
  return 'te'
}

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(readInitialLang)

  const setLang = next => {
    const value = next === 'en' ? 'en' : 'te'
    setLangState(value)
    try { localStorage.setItem(LANG_KEY, value) } catch { /* storage can be unavailable */ }
  }
  const toggleLang = () => setLang(lang === 'te' ? 'en' : 'te')

  useEffect(() => {
    document.documentElement.lang = lang
    document.title = lang === 'te'
      ? 'MindSynk — మీ మనసును తెలుసుకోండి • ఆడండి • ఆలోచించండి • ఎదగండి'
      : 'MindSynk — Know Your Mind • Play • Reflect • Grow'
  }, [lang])

  const L = (en, te) => (lang === 'te' ? te : en)

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, L }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLang() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLang must be used inside LanguageProvider')
  return ctx
}

export function LangToggle({ className = '' }) {
  const { lang, setLang } = useLang()
  return (
    <div className={`lang-toggle ${className}`} role="group" aria-label="Language / భాష">
      <button
        type="button"
        className={lang === 'en' ? 'active' : ''}
        onClick={() => setLang('en')}
        aria-pressed={lang === 'en'}
      >
        EN
      </button>
      <button
        type="button"
        className={lang === 'te' ? 'active' : ''}
        onClick={() => setLang('te')}
        aria-pressed={lang === 'te'}
      >
        తెలుగు
      </button>
    </div>
  )
}
