import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHero } from '../components/PageHero.jsx'
import { PhotoPlaceholder } from '../components/PhotoPlaceholder.jsx'
import { useLocale } from '../i18n/useLocale.js'

export function PartnersPage() {
  const { content, path } = useLocale()
  const p = content.pages.partners
  const [filter, setFilter] = useState(0)

  return (
    <>
      <PageHero crumb={p.crumb} displayHtml={p.display} lead={p.lead} />

      <section style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="notice" style={{ marginBottom: 56 }}>
            <b>DRAFT</b>
            <span>{p.notice}</span>
          </div>
          <div className="filter-row">
            <div className="chips">
              {p.filters.map((label, i) => (
                <button
                  type="button"
                  className={`chip${filter === i ? ' on' : ''}`}
                  key={label}
                  onClick={() => setFilter(i)}
                >
                  {label}
                </button>
              ))}
            </div>
            <span className="small">{p.count}</span>
          </div>
          {p.groups.map((g) => (
            <div className="partner-group" key={g.title}>
              <div>
                <p className="en">{g.en}</p>
                <h3 className="h3">{g.title}</h3>
                <p className="count">{g.count}</p>
              </div>
              <div className="marquee">
                {g.names.map((name) => (
                  <div className="wordmark" key={name}>
                    {name}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-2">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <p className="eyebrow">{p.cases.eyebrow}</p>
              <h2 className="h2">{p.cases.heading}</h2>
            </div>
            <Link className="more" to={`${path('capabilities')}#work`}>
              {p.cases.more}
            </Link>
          </div>
          <div className="case-grid">
            {p.cases.items.map((w) => (
              <Link
                className="work-item"
                key={w.title}
                to={`${path('capabilities')}#work`}
              >
                <PhotoPlaceholder label={w.photo} className="ratio-45" />
                <p className="cat">{w.cat}</p>
                <h4>{w.title}</h4>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
