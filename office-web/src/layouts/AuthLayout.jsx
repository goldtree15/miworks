import './AuthLayout.css'

/**
 * 회사소개 메인 비전. 출처: homepage-web/src/content/ko.js
 * pages.about.who.heading — 홈페이지와 공유하지 않고 같은 문장만 둔다.
 */
const ABOUT_VISION_HEADING = ['브랜드의 성공을 만드는', '크리에이티브 파트너']

/**
 * 로그인 전 레이아웃. 업무 메뉴·상단바·좌측 메뉴를 넣지 않는다.
 * 기준: 현재 로그인 화면의 좌측 브랜드 · 우측 폼.
 */
export default function AuthLayout({ children, labelledBy }) {
  return (
    <div className="login-page">
      <section className="login-hero" aria-label="브랜드">
        <img src="/brand/logo-white.svg" alt="miworks moving ideas" />
        <div>
          <h1>
            {ABOUT_VISION_HEADING[0]}
            <br />
            {ABOUT_VISION_HEADING[1]}
          </h1>
        </div>
        <div className="login-hero-bottom">
          <section className="login-notice" aria-labelledby="login-notice-heading">
            <h2 id="login-notice-heading">전체 공지</h2>
            <p className="login-notice-empty">등록된 공지가 없습니다.</p>
          </section>
          <div className="foot">
            (주)엠아이웍스 · 서울 서초구 방배중앙로 214 배원빌딩 4층 401호 · 02-511-8615
          </div>
        </div>
      </section>

      <section className="login-box" aria-labelledby={labelledBy}>
        {children}
      </section>
    </div>
  )
}
