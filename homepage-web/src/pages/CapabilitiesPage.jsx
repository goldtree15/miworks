import { useState } from 'react'
import { PageHero } from '../components/PageHero.jsx'
import { PhotoPlaceholder } from '../components/PhotoPlaceholder.jsx'
import { useLocale } from '../i18n/useLocale.js'

export function CapabilitiesPage() {
  const { content } = useLocale()
  const p = content.pages.capabilities
  const [filter, setFilter] = useState(0)

  return (
    <>
      <PageHero crumb={p.crumb} displayHtml={p.display} lead={p.lead} />

      <section style={{ paddingTop: 0 }}>
        <div className="wrap">
          {p.caps.map((c, i) => (
            <div
              className={`cap-detail${i % 2 ? ' rev' : ''}`}
              key={c.num}
            >
              <PhotoPlaceholder label={c.photo} className="ratio-43" />
              <div>
                <p className="num">{c.num}</p>
                <h2 className="h2">{c.title}</h2>
                <p className="en-title">{c.enTitle}</p>
                <p>{c.body}</p>
                <div className="chips">
                  {c.chips.map((chip) => (
                    <span className="chip" key={chip}>
                      {chip}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-ink">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <p className="eyebrow">{p.process.eyebrow}</p>
              <h2 className="h2">{p.process.heading}</h2>
            </div>
          </div>
          <div className="process">
            {p.process.steps.map((s) => (
              <div key={s.num}>
                <p className="step">{s.num}</p>
                <p className="en">{s.en}</p>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="work">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <p className="eyebrow">{p.portfolio.eyebrow}</p>
              <h2 className="h2">{p.portfolio.heading}</h2>
            </div>
            <p className="small">{p.portfolio.blurb}</p>
          </div>
          <div className="filter-row">
            <div className="chips">
              {p.portfolio.filters.map((label, i) => (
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
            <span className="small">{p.portfolio.count}</span>
          </div>
          <div className="work-grid">
            {p.portfolio.works.map((w) => (
              <a className="work-item" href="#work" key={w.title}>
                <PhotoPlaceholder label={w.photo} className="ratio-43" />
                <p className="cat">{w.cat}</p>
                <h4>{w.title}</h4>
              </a>
            ))}
          </div>
          <p style={{ textAlign: 'center', marginTop: 64 }}>
            <button type="button" className="btn ghost">
              {p.portfolio.more}
            </button>
          </p>
        </div>
      </section>
    </>
  )
}
