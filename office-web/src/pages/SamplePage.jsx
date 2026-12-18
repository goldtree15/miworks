import { Link } from 'react-router-dom'
import '../styles/sample.css'

export default function SamplePage() {
  return (
    <main className="sample-hub">
      <h1>사내 화면 샘플</h1>
      <p>
        공동 작업자·유지보수 담당자가 레이아웃을 확인하는 화면입니다. 기존
        로그인(`/login`)과 스캐폴드 홈(`/`)은 그대로 둡니다.
      </p>
      <ul>
        <li>
          <Link to="/sample/auth">
            로그인 전 · AuthLayout
            <span>상단바·좌측 메뉴 없이 브랜드와 폼만 보입니다.</span>
          </Link>
        </li>
        <li>
          <Link to="/sample/office">
            로그인 후 · OfficeShell + 페이지 슬롯
            <span>상단바 56px, 좌측 메뉴 220px, 제목·설명·동작·본문. 버튼·입력·표.</span>
          </Link>
        </li>
        <li>
          <Link to="/login">
            실제 로그인
            <span>AuthLayout으로 감싼 기존 로그인 화면입니다.</span>
          </Link>
        </li>
      </ul>
    </main>
  )
}
