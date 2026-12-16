import { Link } from 'react-router-dom'
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from '../content/index.js'
import { useLocale } from '../i18n/useLocale.js'
import { InstagramIcon } from './InstagramIcon.jsx'

export function SiteFooter() {
  const { content, path } = useLocale()

  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="foot-top">
          <div>
            <Link className="logo" to={path('home')}>
              <img src="/images/logo-white.svg" alt="miworks moving ideas" />
            </Link>
            <p
              className="tag"
              dangerouslySetInnerHTML={{ __html: content.ui.footerTag }}
            />
            <p className="social">
              <a
                className="social-ig"
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={content.ui.igLabel}
              >
                <InstagramIcon />
                <span>{INSTAGRAM_HANDLE}</span>
              </a>
            </p>
          </div>
          <div>
            <h5>MENU</h5>
            <ul>
              {content.ui.nav.map((item) => (
                <li key={item.path}>
                  <Link to={path(item.path)}>{item.label}</Link>
                </li>
              ))}
              <li>
                <Link to={path('contact')}>{content.ui.footerContact}</Link>
              </li>
            </ul>
          </div>
          <div>
            <h5>CONTACT</h5>
            <ul>
              {content.ui.contactLines.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        </div>
        <div className="foot-bottom">
          <p className="biz">
            {content.ui.biz.map((b) => (
              <span key={b}>{b}</span>
            ))}
          </p>
          <p className="copy">© 2026 MI Works corp. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
