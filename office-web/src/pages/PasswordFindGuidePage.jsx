/**
 * 비밀번호 찾기 결과. 계정 존재·등록 번호 유무와 관계없이 같은 문구만 보여 준다.
 */
import { Link } from 'react-router-dom'
import AuthLayout from '../layouts/AuthLayout.jsx'
import './LoginPage.css'

export default function PasswordFindGuidePage() {
  return (
    <AuthLayout labelledBy="find-guide-heading">
      <h2 id="find-guide-heading">비밀번호 찾기 결과</h2>

      <p className="find-lead">
        등록된 휴대전화가 있으면 임시 비밀번호를 보냈습니다. 받지 못하셨으면 관리자에게
        문의하세요.
      </p>

      <div className="opts">
        <span />
        <Link className="link" to="/login">
          로그인으로 돌아가기
        </Link>
      </div>
    </AuthLayout>
  )
}
