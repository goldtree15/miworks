import { Link } from 'react-router-dom'
import { PhotoPlaceholder } from '../components/PhotoPlaceholder.jsx'
import { CONTACT_EMAIL } from '../content/index.js'
import { useLocale } from '../i18n/useLocale.js'

export function HomePage() {
  const { content, path } = useLocale()
  const p = content.pages.home
  const caps = content.pages.capabilities.caps

  return (
    <>
      <section className="hero">
        <PhotoPlaceholder label={p.hero.photo} dark />
        <div className="wrap">
          <p className="eyebrow">{p.hero.eyebrow}</p>
          <h1
            className="h-display"
            dangerouslySetInnerHTML={{ __html: p.hero.display }}
          />
          <p
            className="kr-copy"
            dangerouslySetInnerHTML={{ __html: p.hero.copy }}
          />
          <div className="actions">
            <Link className="btn light arrow" to={path(p.hero.primary.to)}>
              {p.hero.primary.label}
            </Link>
            <Link className="btn outline-light" to={path(p.hero.secondary.to)}>
              {p.hero.secondary.label}
            </Link>
          </div>
        </div>
        <span className="scroll">{p.hero.scroll}</span>
      </section>

      <section>
        <div className="wrap intro-grid">
          <div>
            <p className="eyebrow">{p.about.eyebrow}</p>
            <h2
              className="h2"
              dangerouslySetInnerHTML={{ __html: p.about.heading }}
            />
            <p className="lead">{p.about.lead}</p>
            <div className="stats">
              {p.about.stats.map((s) => (
                <div key={s.value + s.label}>
                  <b>{s.value}</b>
                  <span>{s.label}</span>
                </div>
              ))}
            </div>
            <p style={{ marginTop: 48 }}>
              <Link className="more" to={path('about')}>
                {p.about.more}
              </Link>
            </p>
          </div>
          <PhotoPlaceholder label={p.about.photo} className="ratio-45" />
        </div>
      </section>

      <section className="bg-2">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <p className="eyebrow">{p.capabilities.eyebrow}</p>
              <h2
                className="h2"
                dangerouslySetInnerHTML={{ __html: p.capabilities.heading }}
              />
            </div>
            <Link className="more" to={path('capabilities')}>
              {p.capabilities.more}
            </Link>
          </div>
          <div className="cap-grid">
            {caps.map((c) => (
              <article className="cap-card" key={c.num}>
                <PhotoPlaceholder label={c.photo} className="ratio-45" />
                <p className="num">{c.num}</p>
                <h3 className="h3">{c.title}</h3>
                <p className="en-title">{c.enTitle}</p>
                <p>{c.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <div className="sec-head">
            <div>
              <p className="eyebrow">{p.work.eyebrow}</p>
              <h2 className="h2">{p.work.heading}</h2>
            </div>
            <Link className="more" to={`${path('capabilities')}#work`}>
              {p.work.more}
            </Link>
          </div>
          <div className="work-grid feature">
            {content.pages.capabilities.portfolio.works.slice(0, 5).map((w) => (
              <Link
                className="work-item"
                key={w.title}
                to={`${path('capabilities')}#work`}
              >
                <PhotoPlaceholder label={w.photo} className="ratio-43" />
                <p className="cat">{w.cat}</p>
                <h4>{w.title}</h4>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="tight bg-2">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <p className="eyebrow">{p.partners.eyebrow}</p>
              <h2
                className="h2"
                dangerouslySetInnerHTML={{ __html: p.partners.heading }}
              />
            </div>
            <Link className="more" to={path('partners')}>
              {p.partners.more}
            </Link>
          </div>
          <div className="marquee">
            {p.partners.names.map((name) => (
              <div className="wordmark" key={name}>
                {name}
              </div>
            ))}
          </div>
          <p className="small" style={{ marginTop: 16 }}>
            {p.partners.note}
          </p>
        </div>
      </section>

      <section className="cta">
        <PhotoPlaceholder dark />
        <div className="wrap">
          <p className="eyebrow">{p.cta.eyebrow}</p>
          <h2
            className="h-display"
            dangerouslySetInnerHTML={{ __html: p.cta.display }}
          />
          <p>{p.cta.copy}</p>
          <div className="actions">
            <Link className="btn light arrow" to={path(p.cta.primary.to)}>
              {p.cta.primary.label}
            </Link>
            <a className="btn outline-light" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
