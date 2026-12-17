import { useEffect, useState } from 'react'
import { login as loginRequest } from '../api/auth.js'
import './LoginPage.css'

const SAVED_ID_KEY = 'miworks.office.loginId'

/** Demo fill-only (시안 역할 버튼). Does not authenticate or set passwords. */
const DEMO_ACCOUNTS = [
  { label: '담당자 · 김민수', loginId: 'minsu.kim' },
  { label: '팀장 · 이정훈', loginId: 'jeonghun.lee' },
  { label: '관리팀 · 박서연', loginId: 'seoyeon.park' },
]

const FLOW_STEPS = ['작성중', '담당완료', '팀장완료', '검수완료']

export default function LoginPage() {
  const [loginId, setLoginId] = useState('')
  const [password, setPassword] = useState('')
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

  function fillDemo(id) {
    setLoginId(id)
    setPassword('')
    setStatus({
      kind: 'stub',
      message:
        '시연용 ID만 채웠습니다. 비밀번호를 입력한 뒤 로그인하세요. (인증 API 연결 전 · 우회 로그인 없음)',
    })
  }

  function onResetRequest(event) {
    event.preventDefault()
    setStatus({
      kind: 'stub',
      message: '비밀번호 초기화는 인증 API·메일 연동 후 제공됩니다. (TODO)',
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
      setStatus({ kind: 'stub', message: '로그인 성공. (후속: GW/ERP 홈 라우팅)' })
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
            placeholder="minsu.kim"
            maxLength={20}
          />

          <label className="field-label" htmlFor="pw">
            비밀번호
          </label>
          <input
            className="inp"
            id="pw"
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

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
          · 5회 연속 실패 시 계정이 잠깁니다. <span className="tbd">협의 중</span>
          <br />· 첫 로그인 시 비밀번호를 변경해야 합니다.
        </div>

        <div className="footnote">
          시연용 빠른 입력 (역할별) — ID만 채웁니다. 인증·권한 우회 없음. 실제 API 연결 전
          스텁입니다.
        </div>
        <div className="demo-roles">
          {DEMO_ACCOUNTS.map((account) => (
            <button
              key={account.loginId}
              type="button"
              onClick={() => fillDemo(account.loginId)}
            >
              {account.label}
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}