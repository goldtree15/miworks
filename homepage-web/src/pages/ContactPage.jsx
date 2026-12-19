import { useState } from 'react'
import { PageHero } from '../components/PageHero.jsx'
import { PhotoPlaceholder } from '../components/PhotoPlaceholder.jsx'
import { InstagramIcon } from '../components/InstagramIcon.jsx'
import { INSTAGRAM_URL } from '../content/index.js'
import { useLocale } from '../i18n/useLocale.js'
import {
  ATTACHMENT_ACCEPT,
  INQUIRY_TYPE_CODES,
  buildInquiryPayload,
  checkAttachments,
  submitInquiry,
} from '../api/inquiries.js'

function formatReceivedAt(value, locale) {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : 'ko-KR', {
    timeZone: 'Asia/Seoul',
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

function fieldErrorText(form, field, code) {
  const label = form.fieldLabels[field] ?? form.fieldLabels.unknown
  const reason = form.errorCodes[code] ?? form.errorCodes.fallback
  return `${label}: ${reason}`
}

export function ContactPage() {
  const { content } = useLocale()
  const p = content.pages.contact
  const f = p.form
  const [inquiryTp, setInquiryTp] = useState(INQUIRY_TYPE_CODES[0])
  const [consent, setConsent] = useState(false)
  const [selectedFiles, setSelectedFiles] = useState([])
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState(null)

  async function onSubmit(e) {
    e.preventDefault()
    if (submitting) return
    setSubmitting(true)
    setResult(null)
    const formEl = e.currentTarget
    const files = selectedFiles
    const attachmentError = checkAttachments(files)
    if (attachmentError) {
      setSubmitting(false)
      setResult({ status: 'error', kind: 'validation', fieldErrors: [attachmentError] })
      return
    }
    const payload = buildInquiryPayload({
      form: formEl,
      locale: content.locale,
      inquiryTp,
      consent,
      budgetPlaceholder: f.budgetOptions[0],
    })
    const response = await submitInquiry(payload, files)
    setSubmitting(false)
    if (response.ok) {
      formEl.reset()
      setInquiryTp(INQUIRY_TYPE_CODES[0])
      setConsent(false)
      setSelectedFiles([])
      setResult({ status: 'success', inquiryNo: response.inquiryNo, receivedAt: response.receivedAt })
      return
    }
    setResult({
      status: 'error',
      kind: response.kind,
      fieldErrors: response.fieldErrors ?? [],
    })
  }

  const fileCount = selectedFiles.length
  const fileNames = selectedFiles.map((file) => file.name).filter(Boolean)
  const receivedLabel = result?.status === 'success' ? formatReceivedAt(result.receivedAt, content.locale) : null
  let statusText = f.after
  let statusClass = 'after'
  if (submitting) {
    statusText = f.submitting
  } else if (result?.status === 'success') {
    statusText = f.success.replace('{inquiryNo}', result.inquiryNo)
    if (receivedLabel) {
      statusText = `${statusText} ${f.successAt.replace('{receivedAt}', receivedLabel)}`
    }
    statusClass = 'after ok'
  } else if (result?.status === 'error') {
    if (result.kind === 'validation') statusText = f.errorValidation
    else if (result.kind === 'payload_too_large') statusText = f.errorPayload
    else if (result.kind === 'rate_limited') statusText = f.errorRateLimited
    else statusText = f.errorUnavailable
    statusClass = 'after err'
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
            <div className="hp" aria-hidden="true">
              <label>
                Website
                <input type="text" name="website" tabIndex={-1} autoComplete="off" />
              </label>
            </div>
            <div className="f-row">
              <div className="field">
                <label>{f.company}</label>
                <input placeholder={f.companyPh} name="company" maxLength={100} />
              </div>
              <div className="field">
                <label>
                  {f.name}
                  <i>*</i>
                </label>
                <input placeholder={f.namePh} name="name" required maxLength={100} />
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
                    <input type="email" placeholder={f.emailPh} name="email" required maxLength={100} />
                  </div>
                  <div className="field">
                    <label>
                      {f.phone}
                      <i>*</i>
                    </label>
                    <input placeholder={f.phonePh} name="phone" required maxLength={20} />
                  </div>
                </>
              ) : (
                <>
                  <div className="field">
                    <label>
                      {f.phone}
                      <i>*</i>
                    </label>
                    <input placeholder={f.phonePh} name="phone" required maxLength={20} />
                  </div>
                  <div className="field">
                    <label>
                      {f.email}
                      <i>*</i>
                    </label>
                    <input type="email" placeholder={f.emailPh} name="email" required maxLength={100} />
                  </div>
                </>
              )}
            </div>
            {content.locale === 'en' ? (
              <div className="f-row">
                <div className="field">
                  <label>{f.region}</label>
                  <input placeholder={f.regionPh} name="region" maxLength={100} />
                </div>
                <div className="field">
                  <label>{f.timeline}</label>
                  <input placeholder={f.timelinePh} name="timeline" maxLength={200} />
                </div>
              </div>
            ) : null}
            <div className="field">
              <label>
                {f.type}
                <i>*</i>
              </label>
              <div className="types">
                {f.types.map((label, index) => {
                  const code = INQUIRY_TYPE_CODES[index]
                  return (
                    <label key={code}>
                      <input
                        type="radio"
                        name="type"
                        value={code}
                        checked={inquiryTp === code}
                        onChange={() => setInquiryTp(code)}
                      />
                      <span>{label}</span>
                    </label>
                  )
                })}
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
                  <input placeholder={f.timelinePh} name="timeline" maxLength={200} />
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
              <textarea placeholder={f.messagePh} name="message" required maxLength={2000} />
            </div>
            <div className="field">
              <label htmlFor="inquiry-files">{f.file}</label>
              <div className="file">
                <b>{f.fileBtn}</b>
                <span>
                  {f.fileHint}
                  {fileCount > 0 ? ` · ${f.fileSelected.replace('{count}', String(fileCount))}` : ''}
                </span>
                <input
                  id="inquiry-files"
                  type="file"
                  name="files"
                  multiple
                  accept={ATTACHMENT_ACCEPT}
                  onChange={(e) => {
                    const added = e.target.files ? Array.from(e.target.files).filter((file) => file && file.name) : []
                    if (added.length > 0) {
                      setSelectedFiles((prev) => [...prev, ...added])
                    }
                    e.target.value = ''
                  }}
                />
              </div>
              {fileNames.length > 0 ? (
                <ul className="file-names">
                  {fileNames.map((name, index) => (
                    <li key={`${index}-${name}`}>{name}</li>
                  ))}
                </ul>
              ) : null}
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
            <button className="btn arrow" type="submit" disabled={submitting}>
              {submitting ? f.submitting : f.submit}
            </button>
            <p className={statusClass} role="status" aria-live="polite">
              {statusText}
            </p>
            {result?.status === 'error' && result.kind === 'validation' && result.fieldErrors.length > 0 ? (
              <ul className="form-errors">
                {result.fieldErrors.map((item) => (
                  <li key={`${item.field}-${item.code}`}>{fieldErrorText(f, item.field, item.code)}</li>
                ))}
              </ul>
            ) : null}
          </form>
        </div>
      </section>
    </>
  )
}
