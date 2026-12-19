import { Link } from 'react-router-dom'
import PasswordInput from '../components/PasswordInput.jsx'
import AuthLayout from '../layouts/AuthLayout.jsx'
import './LoginPage.css'
import '../styles/sample.css'

export default function SampleAuthPage() {
  return (
    <AuthLayout labelledBy="sample-auth-heading">
      <h2 id="sample-auth-heading">로그인 전 샘플</h2>
      <p className="sub">AuthLayout 확인용입니다. 실제 인증은 하지 않습니다.</p>
      <form
        onSubmit={(event) => event.preventDefault()}
        noValidate
        aria-labelledby="sample-auth-heading"
      >
        <label className="field-label" htmlFor="sample-uid">
          사용자 ID
        </label>
        <input className="inp" id="sample-uid" defaultValue="sample.user" readOnly />
        <label className="field-label" htmlFor="sample-pw">
          비밀번호
        </label>
        <PasswordInput id="sample-pw" defaultValue="********" readOnly />
        <button className="btn-login" type="submit">
          샘플 확인
        </button>
      </form>
      <p className="sample-note">
        <Link to="/sample">샘플 목록</Link>
        {' · '}
        <Link to="/login">실제 로그인</Link>
      </p>
    </AuthLayout>
  )
}
