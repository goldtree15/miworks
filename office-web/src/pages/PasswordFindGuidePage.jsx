/**
 * 비밀번호 찾기 안내. 문자 발송 백엔드 연결 전임을 알리고, 이후 절차만 보여 준다.
 * 임시 비밀번호로 로그인하면 기존 pwInitYn 규칙에 따라 /password로 간다.
 */
import { Link } from 'react-router-dom'
import AuthLayout from '../layouts/AuthLayout.jsx'
import './LoginPage.css'

export default function PasswordFindGuidePage() {
  return (
    <AuthLayout labelledBy="find-guide-heading">
      <h2 id="find-guide-heading">임시 비밀번호 안내</h2>
      <p className="sub">임시 비밀번호를 받은 뒤 로그인하는 절차입니다.</p>

      <div className="login-status stub" role="status">
        백엔드가 아직 연결되지 않았습니다. 문자는 발송되지 않았고, 임시 비밀번호도 만들어지지
        않았습니다.
      </div>

      <ol className="find-steps">
        <li>등록된 휴대전화가 있으면 그 번호로, 없으면 입력한 휴대전화로 임시 비밀번호를 보냅니다.</li>
        <li>로그인 화면으로 돌아가 로그인 ID와 받은 임시 비밀번호로 접속합니다.</li>
        <li>임시 비밀번호로 로그인하면 비밀번호 변경 화면으로 이동합니다. 새 비밀번호로 바꾼 뒤에 업무 화면을 이용합니다.</li>
      </ol>

      <div className="opts">
        <span />
        <Link className="link" to="/login">
          로그인으로 돌아가기
        </Link>
      </div>

      <div className="policy">
        · 문자를 받지 못했거나 등록된 번호가 다르면 관리자에게 사원 정보 확인을 요청하세요.
        <br />
        · 첫 로그인·임시 비밀번호 로그인은 기존과 같이 비밀번호를 바꿔야 업무 화면을 쓸 수 있습니다.
      </div>
    </AuthLayout>
  )
}
