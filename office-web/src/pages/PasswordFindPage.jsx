/**
 * 비밀번호 찾기(로그인 전). 로그인 ID만 입력받는다.
 * 제출 후 결과 문구는 한 가지만 보여 주고, 번호 유무는 화면에 드러내지 않는다.
 * 입력한 ID·등록 여부는 로그·저장소·URL에 남기지 않는다.
 */
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../layouts/AuthLayout.jsx'
import './LoginPage.css'

export default function PasswordFindPage() {
  const navigate = useNavigate()
  const [loginId, setLoginId] = useState('')
  const [errors, setErrors] = useState({})

  function onSubmitId(event) {
    event.preventDefault()
    const id = loginId.trim()
    if (!id) {
      setErrors({ loginId: '로그인 ID를 입력해 주세요.' })
      return
    }
    setErrors({})
    setLoginId('')
    navigate('/password/find/guide', { replace: true })
  }

  return (
    <AuthLayout labelledBy="find-heading">
      <h2 id="find-heading">비밀번호 찾기</h2>
      <p className="sub">로그인 ID를 입력하세요.</p>

      <form onSubmit={onSubmitId} noValidate aria-labelledby="find-heading">
        <label className="field-label" htmlFor="find-uid">
          로그인 ID
        </label>
        <input
          className="inp"
          id="find-uid"
          name="loginId"
          autoComplete="username"
          value={loginId}
          onChange={(e) => setLoginId(e.target.value)}
          maxLength={20}
        />
        {errors.loginId ? <p className="field-error">{errors.loginId}</p> : null}

        <button className="btn-login" type="submit">
          다음
        </button>
      </form>

      <div className="opts">
        <span />
        <Link className="link" to="/login">
          로그인으로 돌아가기
        </Link>
      </div>
    </AuthLayout>
  )
}
