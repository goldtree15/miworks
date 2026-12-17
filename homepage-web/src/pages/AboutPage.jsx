import { PageHero } from '../components/PageHero.jsx'
import { PhotoPlaceholder } from '../components/PhotoPlaceholder.jsx'
import { useLocale } from '../i18n/useLocale.js'

export function AboutPage() {
  const { content } = useLocale()
  const p = content.pages.about

  return (
    <>
      <PageHero crumb={p.crumb} displayHtml={p.display} lead={p.lead} />

      <section style={{ paddingTop: 0 }}>
        <div className="wrap">
          <PhotoPlaceholder label={p.heroPhoto} className="ratio-219" />
        </div>
      </section>

      <section style={{ paddingTop: 20 }}>
        <div className="wrap about-lede">
          <div>
            <p className="eyebrow">{p.who.eyebrow}</p>
            <h2
              className="h2"
              style={{ marginTop: 18 }}
              dangerouslySetInnerHTML={{ __html: p.who.heading }}
            />
          </div>
          <div>
            {p.who.bodies.map((body) => (
              <p className="body" key={body.slice(0, 24)}>
                {body}
              </p>
            ))}
            <div className="en-quote">
              <b>{p.who.quoteLabel}</b>
              {p.who.quote}
            </div>
          </div>
        </div>
      </section>

      <section className="tight" style={{ paddingTop: 0 }}>
        <div className="wrap photo-pair">
          <PhotoPlaceholder label={p.photos[0]} className="ratio-169" />
          <PhotoPlaceholder label={p.photos[1]} />
        </div>
      </section>

      <section className="bg-2">
        <div className="wrap">
          <p className="eyebrow">{p.values.eyebrow}</p>
          <h2 className="h2" style={{ margin: '18px 0 56px' }}>
            {p.values.heading}
          </h2>
          <div className="values">
            {p.values.items.map((v) => (
              <div key={v.title}>
                <p className="en">{v.en}</p>
                <h3 className="h3">{v.title}</h3>
                <p>{v.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="wrap overview">
          <div>
            <p className="eyebrow">{p.company.eyebrow}</p>
            <h2 className="h2" style={{ marginTop: 18 }}>
              {p.company.heading}
            </h2>
          </div>
          <table>
            <tbody>
              {p.company.rows.map(([th, td]) => (
                <tr key={th}>
                  <th>{th}</th>
                  <td>{td}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="sec-head">
            <div>
              <p className="eyebrow">{p.history.eyebrow}</p>
              <h2 className="h2">{p.history.heading}</h2>
            </div>
          </div>
          <div className="timeline">
            {p.history.rows.map((row) => (
              <div
                className={`tl-row${row.todo ? ' todo' : ''}`}
                key={row.year}
              >
                <p className="year">{row.year}</p>
                <ul>
                  {row.items.map((item) => (
                    <li key={item.text}>
                      <span>{item.month}</span>
                      {item.text}
                      {item.tag ? (
                        <em className="tag-todo">{item.tag}</em>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
