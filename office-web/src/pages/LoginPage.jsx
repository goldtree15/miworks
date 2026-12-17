import { useEffect, useState } from 'react'
import { login as loginRequest } from '../api/auth.js'
import './LoginPage.css'

const SAVED_ID_KEY = 'miworks.office.loginId'

const FLOW_STEPS = ['작성중', '담당완료', '팀장완료', '검수완료']

export default function LoginPage() {
  const [loginId, setLoginId] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [saveId, setSaveId] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState(null)

  useEffect(() => {
    try {
      const saved = localStorage.getItem(SAVED_ID_KEY)
      if (saved) {
        setLoginId(saved)
        setSaveId(true)
      }
    } catch {
      /* ignore private mode */
    }
  }, [])

  function onResetRequest(event) {
    event.preventDefault()
    setStatus({
      kind: 'stub',
      message: '비밀번호 초기화는 관리자에게 요청해 주세요.',
    })
  }

  async function onSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setStatus(null)

    const result = await loginRequest({ loginId, password })
    setSubmitting(false)

    if (result.ok) {
      try {
        if (saveId) localStorage.setItem(SAVED_ID_KEY, loginId.trim())
        else localStorage.removeItem(SAVED_ID_KEY)
      } catch {
        /* ignore */
      }
      setStatus({ kind: 'stub', message: '로그인되었습니다.' })
      return
    }

    setStatus({
      kind: result.stub ? 'stub' : 'error',
      message: result.message,
    })
  }

  return (
    <div className="login-page">
      <section className="login-hero" aria-label="브랜드">
        <img src="/brand/logo-white.svg" alt="miworks moving ideas" />
        <div>
          <h1>
            사업·프로젝트·견적을
            <br />
            한 화면에서.
          </h1>
          <p>
            사업과 프로젝트를 등록하고, 매입·매출 견적서를
            <br />
            담당자 → 팀장 → 관리팀 순서로 완료·검수합니다.
          </p>
          <div className="flow" aria-hidden="true">
            {FLOW_STEPS.flatMap((step, index) =>
              index === 0
                ? [<span key={step}>{step}</span>]
                : [
                    <i key={`arrow-${step}`}>→</i>,
                    <span key={step}>{step}</span>,
                  ],
            )}
          </div>
        </div>
        <div className="foot">
          (주)엠아이웍스 · 서울 서초구 방배중앙로 214 배원빌딩 4층 401호 · 02-511-8615
        </div>
      </section>

      <section className="login-box" aria-labelledby="login-heading">
        <h2 id="login-heading">로그인</h2>
        <p className="sub">임직원 계정으로 로그인하세요.</p>

        <form onSubmit={onSubmit} noValidate>
          <label className="field-label" htmlFor="uid">
            사용자 ID
          </label>
          <input
            className="inp"
            id="uid"
            name="loginId"
            autoComplete="username"
            value={loginId}
            onChange={(e) => setLoginId(e.target.value)}
            maxLength={20}
          />

          <label className="field-label" htmlFor="pw">
            비밀번호
          </label>
          <div className="pw-wrap">
            <input
              className="inp"
              id="pw"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              className="pw-toggle"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? '비밀번호 숨기기' : '비밀번호 보기'}
              aria-pressed={showPassword}
              aria-controls="pw"
              title={showPassword ? '비밀번호 숨기기' : '비밀번호 보기'}
            >
              {showPassword ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </div>

          <div className="opts">
            <label>
              <input
                type="checkbox"
                checked={saveId}
                onChange={(e) => setSaveId(e.target.checked)}
              />
              ID 저장
            </label>
            <button type="button" className="link" onClick={onResetRequest}>
              비밀번호 초기화 요청
            </button>
          </div>

          <button className="btn-login" type="submit" disabled={submitting}>
            {submitting ? '로그인 중…' : '로그인'}
          </button>
        </form>

        {status ? (
          <div
            className={`login-status ${status.kind === 'stub' ? 'stub' : 'error'}`}
            role="status"
          >
            {status.message}
          </div>
        ) : null}

        <div className="policy">
          · 비밀번호는 8자 이상, 영문·숫자·특수문자를 조합합니다.
          <br />
          · 5회 연속 실패 시 계정이 잠깁니다.
          <br />· 첫 로그인 시 비밀번호를 변경해야 합니다.
        </div>
      </section>
    </div>
  )
}

function EyeIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

function EyeOffIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 19c-7 0-11-7-11-7a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 7 11 7a18.5 18.5 0 0 1-2.16 3.19" />
      <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  )
}
