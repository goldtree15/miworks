import './PageSlot.css'

/**
 * OfficeShell 안 업무 페이지 슬롯.
 * 제목 · 설명 · 동작 · 본문. 경로 표시(crumb)는 제목 위에 둘 수 있다.
 */
export default function PageSlot({ crumb, title, description, actions, children }) {
  return (
    <div className="office-page">
      {crumb ? <div className="office-crumb">{crumb}</div> : null}
      <div className="office-page-head">
        <div className="office-page-head-text">
          <h1>{title}</h1>
          {description ? <p className="office-page-desc">{description}</p> : null}
        </div>
        {actions ? <div className="office-page-actions">{actions}</div> : null}
      </div>
      <div className="office-page-body">{children}</div>
    </div>
  )
}
