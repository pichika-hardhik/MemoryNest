// @ts-nocheck
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import type { Language } from '@/types'
import en from '@/locales/en.json'
import te from '@/locales/te.json'
import hi from '@/locales/hi.json'

type TranslationDict = typeof en

const LOCALES: Record<Language, TranslationDict> = { en, te, hi }

interface LanguageContextValue {
  language: Language
  setLanguage: (l: Language) => void
  t: (key: string, vars?: Record<string, string | number>) => string
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

/** Resolve a dotted key path in a nested object */
function resolve(obj: Record<string, unknown>, path: string): string {
  const parts = path.split('.')
  let current: unknown = obj
  for (const part of parts) {
    if (current == null || typeof current !== 'object') return path
    current = (current as Record<string, unknown>)[part]
  }
  return typeof current === 'string' ? current : path
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageSt] = useState<Language>(() => {
    return (localStorage.getItem('mn-language') as Language) ?? 'en'
  })

  const setLanguage = useCallback((l: Language) => {
    setLanguageSt(l)
    localStorage.setItem('mn-language', l)
  }, [])

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>): string => {
      const dict = LOCALES[language] as unknown as Record<string, unknown>
      let value = resolve(dict, key)
      if (vars) {
        Object.entries(vars).forEach(([k, v]) => {
          value = value.replaceAll(`{${k}}`, String(v))
        })
      }
      return value
    },
    [language],
  )

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider')
  return ctx
}
