import { useEffect } from 'react'
import { SITE } from '../content/index.js'
import { hreflangUrls } from '../i18n/paths.js'
import { useLocale } from '../i18n/useLocale.js'

function upsertMeta(attr, key, content) {
  if (!content) return
  let el = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function upsertLink(rel, hreflang, href) {
  const sel = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]:not([hreflang])`
  let el = document.head.querySelector(sel)
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', rel)
    if (hreflang) el.setAttribute('hreflang', hreflang)
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

/** Updates document lang, title, description, og, hreflang for the active page. */
export function SeoHead({ pageKey }) {
  const { locale, content } = useLocale()
  const page = content.pages[pageKey]
  const title = `${page.title} | ${content.titleSuffix}`
  const description = page.description || content.description

  useEffect(() => {
    const alts = hreflangUrls(pageKey)
    const origin = window.location.origin
    const canonical = `${origin}${alts[locale]}`

    document.documentElement.lang = locale
    document.title = title

    upsertMeta('name', 'description', description)
    upsertMeta('property', 'og:title', title)
    upsertMeta('property', 'og:description', description)
    upsertMeta('property', 'og:locale', content.ogLocale)
    upsertMeta('property', 'og:type', 'website')
    upsertMeta('property', 'og:url', canonical)
    upsertMeta('property', 'og:site_name', SITE.nameEn)

    document.head
      .querySelectorAll('meta[property="og:locale:alternate"]')
      .forEach((n) => n.remove())
    const altLocale = locale === 'ko' ? 'en_US' : 'ko_KR'
    upsertMeta('property', 'og:locale:alternate', altLocale)

    upsertLink('canonical', null, canonical)
    upsertLink('alternate', 'ko', `${origin}${alts.ko}`)
    upsertLink('alternate', 'en', `${origin}${alts.en}`)
    upsertLink('alternate', 'x-default', `${origin}${alts.ko}`)
  }, [locale, pageKey, title, description, content.ogLocale])

  return null
}
