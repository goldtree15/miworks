import { useLocale } from '../i18n/useLocale.js'

export function PageHero({ crumb, displayHtml, lead }) {
  const { content } = useLocale()

  return (
    <section className="page-hero">
      <div className="wrap">
        <div className="title">
          <div>
            <p className="crumb">
              {content.ui.home} / {crumb}
            </p>
            <p className="eyebrow">{crumb}</p>
            <h1 className="h-display" dangerouslySetInnerHTML={{ __html: displayHtml }} />
          </div>
          <p className="lead">{lead}</p>
        </div>
      </div>
    </section>
  )
}
