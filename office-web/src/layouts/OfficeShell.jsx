import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import './OfficeShell.css'

const DEFAULT_MENU = [
  { group: '샘플' },
  { key: 'list', label: '목록 샘플', to: '/sample/office' },
  { key: 'auth', label: '로그인 전 샘플', to: '/sample/auth' },
  { group: '안내' },
  { key: 'login', label: '실제 로그인', to: '/login' },
  { key: 'home', label: '스캐폴드 홈', to: '/' },
]

/**
 * 로그인 후 셸. 상단바 56px · 좌측 메뉴 220px.
 * 768px 미만: 햄버거 · 하단 탭. ERP(pcOnly)는 모바일에서 PC 안내.
 * 메뉴 숨김은 참고용이며, 허용 여부는 서버가 검사한다.
 * 실제 업무 화면은 app/session.jsx의 OfficeRoute가 내 메뉴(/api/auth/menus)로 menu·onLogout을 넘긴다.
 */
export default function OfficeShell({
  children,
  menu = DEFAULT_MENU,
  activeKey = 'list',
  userLabel = '샘플 사용자',
  userMeta = '레이아웃 확인용',
  pcOnly = false,
  homeTo = '/sample/office',
  onLogout,
  menuNote = '메뉴는 샘플입니다. 권한의 최종 검사는 서버가 합니다.',
}) {
  const [navOpen, setNavOpen] = useState(false)

  useEffect(() => {
    document.body.classList.toggle('office-nav-open', navOpen)
    return () => document.body.classList.remove('office-nav-open')
  }, [navOpen])

  function closeNav() {
    setNavOpen(false)
  }

  const tabs = menu.filter((item) => item.key).slice(0, 4)

  return (
    <div className={`office-shell${pcOnly ? ' is-pc-only' : ''}`}>
      <header className="office-topbar">
        <button
          type="button"
          className="office-hamb"
          aria-expanded={navOpen}
          aria-controls="office-side"
          aria-label={navOpen ? '메뉴 닫기' : '메뉴 열기'}
          onClick={() => setNavOpen((v) => !v)}
        >
          ☰
        </button>
        <Link className="office-brand" to={homeTo} onClick={closeNav}>
          <img src="/brand/logo-white.svg" alt="miworks" />
          <span>OFFICE</span>
        </Link>
        <div className="office-search" aria-hidden="true">
          사업·프로젝트·견적번호 검색
        </div>
        <div className="office-topbar-spacer" />
        <div className="office-user">
          <div className="office-avatar" aria-hidden="true">
            {userLabel.slice(0, 1)}
          </div>
          <div>
            {userLabel}
            <small>{userMeta}</small>
          </div>
        </div>
        {onLogout ? (
          <button type="button" className="office-logout" onClick={onLogout}>
            로그아웃
          </button>
        ) : (
          <Link className="office-logout" to="/login">
            로그인
          </Link>
        )}
      </header>

      <div className="office-layout">
        {navOpen ? (
          <button
            type="button"
            className="office-side-bg"
            aria-label="메뉴 닫기"
            onClick={closeNav}
          />
        ) : null}

        <nav id="office-side" className="office-side" aria-label="업무 메뉴">
          {menu.map((item) =>
            item.group ? (
              <h6 key={`g-${item.group}`}>{item.group}</h6>
            ) : (
              <Link
                key={item.key}
                to={item.to}
                className={item.key === activeKey ? 'on' : undefined}
                onClick={closeNav}
              >
                {item.label}
              </Link>
            ),
          )}
          {menuNote ? <p className="office-side-note">{menuNote}</p> : null}
        </nav>

        <main className="office-main">{children}</main>
      </div>

      <nav className="office-mtabs" aria-label="하단 탭">
        {tabs.map((item) => (
          <Link
            key={item.key}
            to={item.to}
            className={item.key === activeKey ? 'on' : undefined}
          >
            <span aria-hidden="true">•</span>
            {item.label}
          </Link>
        ))}
      </nav>

      {pcOnly ? (
        <div className="office-pc-gate" role="dialog" aria-label="PC 전용 안내">
          <div className="office-pc-gate-card">
            <h2>PC에서 이용해 주세요</h2>
            <p>
              ERP는 PC 전용입니다. 최소 화면 폭 <b>1280px</b>에서 이용해 주세요.
            </p>
            <p className="muted">
              휴대폰·좁은 화면에서는 제공하지 않습니다. 그룹웨어의 간단 업무만
              모바일에서 이용할 수 있습니다.
            </p>
          </div>
        </div>
      ) : null}
    </div>
  )
}
