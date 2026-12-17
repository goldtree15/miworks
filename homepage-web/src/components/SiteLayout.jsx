import { Outlet, ScrollRestoration } from 'react-router-dom'
import { LocaleProvider } from '../i18n/LocaleContext.jsx'
import { useLocale } from '../i18n/useLocale.js'
import { SeoHead } from './SeoHead.jsx'
import { SiteFooter } from './SiteFooter.jsx'
import { SiteHeader } from './SiteHeader.jsx'

function LayoutInner() {
  const { pageKey } = useLocale()
  return (
    <>
      <SeoHead pageKey={pageKey} />
      <SiteHeader />
      <main>
        <Outlet />
      </main>
      <SiteFooter />
      <ScrollRestoration />
    </>
  )
}

export function SiteLayout() {
  return (
    <LocaleProvider>
      <LayoutInner />
    </LocaleProvider>
  )
}
