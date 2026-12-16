import { createContext, useMemo } from 'react'
import { useLocation } from 'react-router-dom'
import { getContent } from '../content/index.js'
import { localePath, parsePath } from './paths.js'

export const LocaleContext = createContext(null)

export function LocaleProvider({ children }) {
  const { pathname } = useLocation()
  const value = useMemo(() => {
    const { locale, pageKey } = parsePath(pathname)
    const content = getContent(locale)
    return {
      locale,
      pageKey,
      content,
      path: (key) => localePath(locale, key),
    }
  }, [pathname])

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
}
