/**
 * ID 찾기(로그인 전). 사용자 이름과, 사번 또는 휴대전화 번호를 입력받는다.
 * 백엔드 연결 전: ID 조회·문자 발송을 하지 않고, 휴대전화는 로그·저장소·URL에 남기지 않는다.
 */
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../layouts/AuthLayout.jsx'
import './LoginPage.css'

function digitsOnly(value) {
  return value.replace(/\D/g, '')
}

function looksLikeMobile(value) {
  const digits = digitsOnly(value)
  return digits.startsWith('01') || /^01/.test(value.trim())
}

function isMobilePhone(value) {
  return /^01[016789]\d{7,8}$/.test(digitsOnly(value))
}

export default function IdFindPage() {
  const navigate = useNavigate()
  const [userNm, setUserNm] = useState('')
  const [identity, setIdentity] = useState('')
  const [errors, setErrors] = useState({})

  function onSubmit(event) {
    event.preventDefault()
    const name = userNm.trim()
    const key = identity.trim()
    const nextErrors = {}
    if (!name) nextErrors.userNm = '사용자 이름을 입력해 주세요.'
    if (!key) nextErrors.identity = '사번 또는 휴대전화 번호를 입력해 주세요.'
    else if (looksLikeMobile(key) && !isMobilePhone(key)) {
      nextErrors.identity = '휴대전화 번호 형식을 확인해 주세요.'
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    // 백엔드 연결 지점(Claude): 여기서 이름과 사번 또는 휴대전화로 사용자를 찾고,
    // 매핑되면 등록 휴대전화로 ID를 보낸다. 지금은 호출하지 않는다.
    setIdentity('')
    navigate('/id/find/guide', { replace: true })
  }

  return (
    <AuthLayout labelledBy="id-find-heading">
      <h2 id="id-find-heading">ID 찾기</h2>
      <p className="sub">사용자 이름과, 사번 또는 휴대전화 번호를 입력하세요.</p>

      <form onSubmit={onSubmit} noValidate aria-labelledby="id-find-heading">
        <label className="field-label" htmlFor="id-find-name">
          사용자 이름
        </label>
        <input
          className="inp"
          id="id-find-name"
          name="userNm"
          autoComplete="name"
          value={userNm}
          onChange={(e) => setUserNm(e.target.value)}
          maxLength={50}
        />
        {errors.userNm ? <p className="field-error">{errors.userNm}</p> : null}

        <label className="field-label" htmlFor="id-find-identity">
          사번 또는 휴대전화 번호
        </label>
        <input
          className="inp"
          id="id-find-identity"
          name="identity"
          autoComplete="off"
          value={identity}
          onChange={(e) => setIdentity(e.target.value)}
          maxLength={20}
          aria-describedby="id-find-identity-hint"
        />
        <p className="field-hint" id="id-find-identity-hint">
          공백 없이 숫자만 입력해 주세요.
        </p>
        {errors.identity ? <p className="field-error">{errors.identity}</p> : null}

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

      <div className="policy">
        · 입력한 정보가 사용자 정보와 맞으면 등록된 휴대전화로 ID를 보냅니다.
        <br />
        · 휴대전화 번호는 찾기 절차에만 쓰고, 화면 주소나 저장소에 남기지 않습니다.
      </div>
    </AuthLayout>
  )
}
