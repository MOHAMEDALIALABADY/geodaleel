import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { L } from './types'

/** Set for builds shown inside a sandboxed frame, where video embeds, remote images and printing are blocked. */
export const sandboxed = import.meta.env.VITE_SANDBOXED === '1'

export type Lang = 'ar' | 'en'

interface AppState {
  lang: Lang
  setLang: (l: Lang) => void
  /** Picks the current language, from a pair or from a record. */
  t: (ar: string | L, en?: string) => string
  num: (n: number, digits?: number) => string
  date: (time: number, short?: boolean) => string
  open: (id: string, at?: number) => void
  playing: { id: string; at: number } | null
  close: () => void
}

const Ctx = createContext<AppState | null>(null)
export const useApp = () => useContext(Ctx)!

export const store = {
  get<T>(key: string, fallback: T): T {
    try {
      const v = localStorage.getItem(`geodaleel:${key}`)
      return v ? (JSON.parse(v) as T) : fallback
    } catch {
      return fallback
    }
  },
  set(key: string, value: unknown) {
    try {
      localStorage.setItem(`geodaleel:${key}`, JSON.stringify(value))
    } catch {
      // Private windows can refuse storage. The site still works, it just will not remember.
    }
  },
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => (store.get<string>('lang', 'ar') === 'en' ? 'en' : 'ar'))
  const [playing, setPlaying] = useState<AppState['playing']>(null)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    store.set('lang', lang)
  }, [lang])

  const value: AppState = {
    lang,
    setLang,
    t: (ar, en) => (typeof ar === 'string' ? (lang === 'ar' ? ar : en!) : ar[lang]),
    num: (n, digits = 0) => n.toLocaleString('en-US', { maximumFractionDigits: digits }),
    // Gregorian months with western digits, to match the rest of the site.
    date: (time, short) => new Date(time).toLocaleDateString(lang === 'ar' ? 'ar-EG-u-ca-gregory-nu-latn' : 'en-GB', { day: 'numeric', month: short ? 'short' : 'long', ...(!short && { year: 'numeric' }) }),
    open: (id, at = 0) => setPlaying({ id, at: Math.max(0, at) }),
    playing,
    close: () => setPlaying(null),
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useRoute(): [string, string | undefined] {
  const read = () => {
    // Only the first "--" separates: some video ids contain one themselves.
    const hash = location.hash.slice(1)
    const cut = hash.indexOf('--')
    const [page, arg] = cut < 0 ? [hash, undefined] : [hash.slice(0, cut), hash.slice(cut + 2)]
    return [page, arg && decodeURIComponent(arg)] as [string, string | undefined]
  }
  const [route, setRoute] = useState(read)
  useEffect(() => {
    const on = () => {
      setRoute(read())
      scrollTo(0, 0)
    }
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  return route
}

export function useWidth<T extends HTMLElement>(): [(el: T | null) => void, number] {
  const [el, setEl] = useState<T | null>(null)
  const [width, setWidth] = useState(0)
  useEffect(() => {
    if (!el) return
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [el])
  return [setEl, width]
}
