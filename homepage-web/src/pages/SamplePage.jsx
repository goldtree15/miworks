import { PageHero } from '../components/PageHero.jsx'
import { useLocale } from '../i18n/useLocale.js'

/** 헤더·푸터 확인용. SiteLayout이 헤더·본문·푸터를 그대로 감싼다. */
export function SamplePage() {
  const { content } = useLocale()
  const p = content.pages.sample

  return (
    <>
      <PageHero crumb={p.crumb} displayHtml={p.display} lead={p.lead} />
      <section>
        <div className="wrap">
          <p className="lead">{p.body}</p>
        </div>
      </section>
    </>
  )
}
