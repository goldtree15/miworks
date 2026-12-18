/** Route helpers: KO has no /ko prefix; EN uses /en. */

export const LOCALES = ['ko', 'en']

export const PAGE_KEYS = ['home', 'about', 'capabilities', 'partners', 'contact', 'sample']

const PATH_BY_KEY = {
  home: '',
  about: 'about',
  capabilities: 'capabilities',
  partners: 'partners',
  contact: 'contact',
  sample: 'sample',
}

/** Absolute path for a page in a locale. */
export function localePath(locale, pageKey = 'home') {
  const segment = PATH_BY_KEY[pageKey] ?? ''
  if (locale === 'en') {
    return segment ? `/en/${segment}` : '/en'
  }
  return segment ? `/${segment}` : '/'
}

/** Opposite-language path for the same page. */
export function switchLocalePath(pathname) {
  const { locale, pageKey } = parsePath(pathname)
  return localePath(locale === 'en' ? 'ko' : 'en', pageKey)
}

export function parsePath(pathname) {
  const clean = (pathname || '/').replace(/\/+$/, '') || '/'
  if (clean === '/en' || clean.startsWith('/en/')) {
    const rest = clean === '/en' ? '' : clean.slice(4)
    return { locale: 'en', pageKey: keyFromSegment(rest) }
  }
  const rest = clean === '/' ? '' : clean.slice(1)
  return { locale: 'ko', pageKey: keyFromSegment(rest) }
}

function keyFromSegment(segment) {
  if (!segment) return 'home'
  const found = Object.entries(PATH_BY_KEY).find(([, s]) => s === segment)
  return found ? found[0] : 'home'
}

export function hreflangUrls(pageKey) {
  return {
    ko: localePath('ko', pageKey),
    en: localePath('en', pageKey),
  }
}
