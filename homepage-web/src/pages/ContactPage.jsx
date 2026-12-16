import { useState } from 'react'
import { PageHero } from '../components/PageHero.jsx'
import { PhotoPlaceholder } from '../components/PhotoPlaceholder.jsx'
import { InstagramIcon } from '../components/InstagramIcon.jsx'
import { INSTAGRAM_URL } from '../content/index.js'
import { useLocale } from '../i18n/useLocale.js'

export function ContactPage() {
  const { content } = useLocale()
  const p = content.pages.contact
  const f = p.form
  const [type, setType] = useState(f.types[0])
  const [consent, setConsent] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  function onSubmit(e) {
    e.preventDefault()
    // CMS / groupware inquiry API slot — static stub for now
    setSubmitted(true)
  }

  return (
    <>
      <PageHero crumb={p.crumb} displayHtml={p.display} lead={p.lead} />

      <section style={{ paddingTop: 0 }}>
        <div className="wrap contact-grid">
          <div>
            <p className="eyebrow">{p.info.eyebrow}</p>
            <h2 className="h2" style={{ marginTop: 18 }}>
              {p.info.heading}
            </h2>
            <dl className="info-list">
              {p.info.rows.map((row) => (
                <div key={row.dt}>
                  <dt>{row.dt}</dt>
                  <dd>
                    {row.ig ? (
                      <a
                        className="info-ig"
                        href={INSTAGRAM_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <InstagramIcon />
                        {row.dd}
                      </a>
                    ) : (
                      <>
                        <span dangerouslySetInnerHTML={{ __html: row.dd }} />
                        {row.small ? <small>{row.small}</small> : null}
                        {row.tag ? <em className="tag-todo">{row.tag}</em> : null}
                      </>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
            <div className="map">
              <PhotoPlaceholder label={p.info.mapLabel} className="ratio-43" map />
              <a className="map-link" href="#">
                {p.info.mapLink}
              </a>
            </div>
          </div>

          <form className="form" onSubmit={onSubmit}>
            <h2>{f.title}</h2>
            <p>
              <b style={{ color: 'var(--accent)' }}>*</b> {f.requiredNote.replace(/^\*\s*/, '')}
            </p>
            <div className="f-row">
              <div className="field">
                <label>{f.company}</label>
                <input placeholder={f.companyPh} name="company" />
              </div>
              <div className="field">
                <label>
                  {f.name}
                  <i>*</i>
                </label>
                <input placeholder={f.namePh} name="name" required />
              </div>
            </div>
            <div className="f-row">
              {content.locale === 'en' ? (
                <>
                  <div className="field">
                    <label>
                      {f.email}
                      <i>*</i>
                    </label>
                    <input type="email" placeholder={f.emailPh} name="email" required />
                  </div>
                  <div className="field">
                    <label>
                      {f.phone}
                      <i>*</i>
                    </label>
                    <input placeholder={f.phonePh} name="phone" required />
                  </div>
                </>
              ) : (
                <>
                  <div className="field">
                    <label>
                      {f.phone}
                      <i>*</i>
                    </label>
                    <input placeholder={f.phonePh} name="phone" required />
                  </div>
                  <div className="field">
                    <label>
                      {f.email}
                      <i>*</i>
                    </label>
                    <input type="email" placeholder={f.emailPh} name="email" required />
                  </div>
                </>
              )}
            </div>
            {content.locale === 'en' ? (
              <div className="f-row">
                <div className="field">
                  <label>{f.region}</label>
                  <input placeholder={f.regionPh} name="region" />
                </div>
                <div className="field">
                  <label>{f.timeline}</label>
                  <input placeholder={f.timelinePh} name="timeline" />
                </div>
              </div>
            ) : null}
            <div className="field">
              <label>
                {f.type}
                <i>*</i>
              </label>
              <div className="types">
                {f.types.map((t) => (
                  <label key={t}>
                    <input
                      type="radio"
                      name="type"
                      checked={type === t}
                      onChange={() => setType(t)}
                    />
                    <span>{t}</span>
                  </label>
                ))}
              </div>
            </div>
            {content.locale === 'ko' ? (
              <div className="f-row">
                <div className="field">
                  <label>{f.budget}</label>
                  <select name="budget" defaultValue={f.budgetOptions[0]}>
                    {f.budgetOptions.map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>{f.timeline}</label>
                  <input placeholder={f.timelinePh} name="timeline" />
                </div>
              </div>
            ) : (
              <div className="field">
                <label>{f.budget}</label>
                <select name="budget" defaultValue={f.budgetOptions[0]}>
                  {f.budgetOptions.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </div>
            )}
            <div className="field">
              <label>
                {f.message}
                <i>*</i>
              </label>
              <textarea placeholder={f.messagePh} name="message" required />
            </div>
            <div className="field">
              <label>{f.file}</label>
              <div className="file">
                <b>{f.fileBtn}</b>
                {f.fileHint}
              </div>
            </div>
            <label className="consent">
              <input
                type="checkbox"
                className="box"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                required
                style={{ appearance: 'auto', width: 20, height: 20 }}
              />
              <span>
                <b>{f.consentTitle}</b>
                <br />
                {f.consentBody} <a href="#">{f.privacy}</a>
              </span>
            </label>
            <button className="btn arrow" type="submit">
              {f.submit}
            </button>
            <p className="after">{submitted ? f.stubNote : f.after}</p>
          </form>
        </div>
      </section>
    </>
  )
}
