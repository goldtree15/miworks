/**
 * ID 찾기 안내. 백엔드 연결 전이라 실제 전송했다고 쓰지 않는다.
 */
import { Link } from 'react-router-dom'
import AuthLayout from '../layouts/AuthLayout.jsx'
import './LoginPage.css'

export default function IdFindGuidePage() {
  return (
    <AuthLayout labelledBy="id-find-guide-heading">
      <h2 id="id-find-guide-heading">ID 찾기 안내</h2>
      <p className="sub">입력한 정보가 맞으면 휴대전화로 ID를 받는 절차입니다.</p>

      <div className="login-status stub" role="status">
        백엔드가 아직 연결되지 않았습니다. 사용자 조회와 문자 발송은 하지 않았고, ID도
        전송되지 않았습니다.
      </div>

      <ol className="find-steps">
        <li>사용자 이름과 사번 또는 휴대전화가 사용자 정보와 매핑되면, 등록된 휴대전화로 ID를 전송합니다.</li>
        <li>휴대전화에서 ID를 확인한 뒤 로그인 화면으로 돌아가 로그인합니다.</li>
      </ol>

      <div className="opts">
        <span />
        <Link className="link" to="/login">
          로그인으로 돌아가기
        </Link>
      </div>

      <div className="policy">
        · 문자를 받지 못했거나 등록 정보가 다르면 관리자에게 사원 정보 확인을 요청하세요.
      </div>
    </AuthLayout>
  )
}
