/**
 * 비밀번호 찾기(로그인 전).
 * 1) 로그인 ID만 입력
 * 2) 등록 휴대전화가 있으면 그 번호로 임시 비밀번호가 발송된다고 안내
 * 3) 사원정보에 번호가 없을 때만 휴대전화 입력
 * 백엔드 연결 전: 사용자 조회·번호 유무 판정·문자 발송을 하지 않는다.
 * 휴대전화는 로그·저장소·URL에 남기지 않는다.
 */
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../layouts/AuthLayout.jsx'
import './LoginPage.css'

function digitsOnly(value) {
  return value.replace(/\D/g, '')
}

function isMobilePhone(value) {
  return /^01[016789]\d{7,8}$/.test(digitsOnly(value))
}

export default function PasswordFindPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState('id')
  const [loginId, setLoginId] = useState('')
  const [mobileTel, setMobileTel] = useState('')
  const [errors, setErrors] = useState({})

  function goGuide() {
    setMobileTel('')
    navigate('/password/find/guide', { replace: true })
  }

  function onSubmitId(event) {
    event.preventDefault()
    const id = loginId.trim()
    if (!id) {
      setErrors({ loginId: '로그인 ID를 입력해 주세요.' })
      return
    }
    setErrors({})
    // 백엔드 연결 지점(Claude): 여기서 로그인 ID로 사원을 조회한다.
    // 등록 휴대전화가 있으면 임시 비밀번호를 그 번호로 보낸 뒤 아래 안내 단계로,
    // 없으면 mobile 단계로 보낸다. 지금은 조회하지 않고 안내 단계만 연다.
    setStep('registered')
  }

  function onSubmitMobile(event) {
    event.preventDefault()
    if (!mobileTel.trim()) {
      setErrors({ mobileTel: '휴대전화 번호를 입력해 주세요.' })
      return
    }
    if (!isMobilePhone(mobileTel)) {
      setErrors({ mobileTel: '휴대전화 번호 형식을 확인해 주세요.' })
      return
    }
    setErrors({})
    // 백엔드 연결 지점(Claude): 등록 번호가 없던 사원에 한해
    // 입력한 휴대전화로 임시 비밀번호를 보낸다. 지금은 호출하지 않는다.
    goGuide()
  }

  if (step === 'registered') {
    return (
      <AuthLayout labelledBy="find-registered-heading">
        <h2 id="find-registered-heading">등록된 휴대전화 안내</h2>
        <p className="sub">로그인 ID 확인 다음 단계입니다.</p>

        <div className="login-status stub" role="status">
          백엔드가 아직 연결되지 않았습니다. 사용자 조회와 문자 발송은 하지 않았고, 임시
          비밀번호도 만들어지지 않았습니다.
        </div>

        <p className="find-lead">
          사용자 정보에 등록된 휴대전화가 있으면, 등록된 휴대전화번호로 임시 비밀번호가
          발송됩니다.
        </p>

        <button className="btn-login" type="button" onClick={goGuide}>
          다음
        </button>

        <div className="opts">
          <button type="button" className="link" onClick={() => { setErrors({}); setStep('mobile') }}>
            사원정보에 휴대전화 번호가 없는 경우
          </button>
          <Link className="link" to="/login">
            로그인으로 돌아가기
          </Link>
        </div>

        <div className="policy">
          · 등록 번호가 있으면 이 화면에서 번호를 다시 입력하지 않습니다.
          <br />
          · 번호 유무는 백엔드 연결 후에만 판정합니다. 지금은 두 경로를 화면에서 확인할 수 있습니다.
        </div>
      </AuthLayout>
    )
  }

  if (step === 'mobile') {
    return (
      <AuthLayout labelledBy="find-mobile-heading">
        <h2 id="find-mobile-heading">휴대전화 번호 입력</h2>
        <p className="sub">사원정보에 휴대전화 번호가 없을 때만 입력합니다.</p>

        <div className="login-status stub" role="status">
          백엔드가 아직 연결되지 않았습니다. 입력한 번호로 문자가 발송되지 않습니다.
        </div>

        <form onSubmit={onSubmitMobile} noValidate aria-labelledby="find-mobile-heading">
          <label className="field-label" htmlFor="find-mobile">
            휴대전화 번호
          </label>
          <input
            className="inp"
            id="find-mobile"
            name="mobileTel"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="01012345678"
            value={mobileTel}
            onChange={(e) => setMobileTel(e.target.value)}
            maxLength={13}
            aria-describedby="find-mobile-hint"
          />
          <p className="field-hint" id="find-mobile-hint">
            공백 없이 숫자만 입력해 주세요.
          </p>
          {errors.mobileTel ? <p className="field-error">{errors.mobileTel}</p> : null}

          <button className="btn-login" type="submit">
            다음
          </button>
        </form>

        <div className="opts">
          <button
            type="button"
            className="link"
            onClick={() => {
              setMobileTel('')
              setErrors({})
              setStep('registered')
            }}
          >
            등록 번호 안내로 돌아가기
          </button>
          <Link className="link" to="/login">
            로그인으로 돌아가기
          </Link>
        </div>

        <div className="policy">
          · 입력한 휴대전화 번호는 찾기 절차에만 쓰고, 화면 주소나 저장소에 남기지 않습니다.
        </div>
      </AuthLayout>
    )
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

      <div className="policy">
        · 사용자 정보에 등록된 휴대전화가 있으면 그 번호로 임시 비밀번호를 받습니다.
        <br />
        · 사원정보에 휴대전화 번호가 없을 때만 다음 단계에서 번호를 입력합니다.
      </div>
    </AuthLayout>
  )
}
