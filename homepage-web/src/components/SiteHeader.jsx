import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { INSTAGRAM_URL } from '../content/index.js'
import { localePath } from '../i18n/paths.js'
import { useLocale } from '../i18n/useLocale.js'
import { InstagramIcon } from './InstagramIcon.jsx'

export function SiteHeader() {
  const { locale, pageKey, content, path } = useLocale()
  const [open, setOpen] = useState(false)

  return (
    <header className="site-header">
      <div className="wrap">
        <Link className="logo" to={path('home')} onClick={() => setOpen(false)}>
          <img src="/images/logo.svg" alt="miworks moving ideas" />
        </Link>
        <button
          type="button"
          className="nav-toggle-label"
          aria-expanded={open}
          aria-controls="site-nav"
          aria-label={open ? content.ui.menuClose : content.ui.menuOpen}
          onClick={() => setOpen((v) => !v)}
        >
          <span />
          <span />
          <span />
        </button>
        <nav id="site-nav" className={`nav${open ? ' is-open' : ''}`}>
          {content.ui.nav.map((item) => (
            <NavLink
              key={item.path}
              to={path(item.path)}
              className={({ isActive }) => (isActive ? 'active' : undefined)}
              onClick={() => setOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
          <a
            className="nav-ig"
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={content.ui.igLabel}
          >
            <InstagramIcon />
            <span>Instagram</span>
          </a>
          <span className="lang-switch">
            <Link
              to={localePath('ko', pageKey)}
              hreflang="ko"
              lang="ko"
              aria-current={locale === 'ko' ? 'true' : undefined}
              onClick={() => setOpen(false)}
            >
              KO
            </Link>
            <Link
              to={localePath('en', pageKey)}
              hreflang="en"
              lang="en"
              aria-current={locale === 'en' ? 'true' : undefined}
              onClick={() => setOpen(false)}
            >
              EN
            </Link>
          </span>
          <NavLink
            to={path('contact')}
            className={({ isActive }) => (isActive ? 'btn active' : 'btn')}
            onClick={() => setOpen(false)}
          >
            {content.ui.contactBtn}
          </NavLink>
        </nav>
      </div>
    </header>
  )
}
