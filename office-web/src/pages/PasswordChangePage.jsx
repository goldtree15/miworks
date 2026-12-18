/**
 * 비밀번호 변경(첫 로그인 강제 변경 · 90일 알람의 변경/유지). 계약: docs/api/office-auth.openapi.yaml
 * 첫 로그인(pwInitYn = Y)이면 유지 버튼이 없고, 변경 전에는 다른 업무 API가 403 PASSWORD_CHANGE_REQUIRED다.
 */
import { useEffect, useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { ApiError, fieldErrorMap } from '../api/client.js'
import { sessionApi } from '../api/session.js'
import { loginPath, useSession } from '../app/session.jsx'
import AuthLayout from '../layouts/AuthLayout.jsx'
import './LoginPage.css'

function safeNext(value) {
  return value && value.startsWith('/') && !value.startsWith('//') ? value : '/'
}

export default function PasswordChangePage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const next = safeNext(params.get('next'))
  const { status, user, restore, signIn, signOut } = useSession()
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (status === 'unknown') restore()
  }, [status, restore])

  if (status === 'unknown') return null
  if (status === 'out') return <Navigate to={loginPath('/password')} replace />

  const forced = user.pwInitYn === 'Y'
  const set = (name) => (e) => setForm((f) => ({ ...f, [name]: e.target.value }))

  /** 변경·유지 성공 후: 응답(LoginUser)으로 세션을 고치고 원래 가려던 화면으로. */
  const done = async (nextUser) => {
    const menus = await signIn(nextUser)
    navigate(next !== '/' ? next : menus.find((m) => m.menuUri)?.menuUri || '/', { replace: true })
  }

  const run = async (call) => {
    setSubmitting(true)
    setErrors({})
    setMessage(null)
    try {
      await done(await call())
    } catch (e) {
      if (!(e instanceof ApiError)) throw e
      setErrors(fieldErrorMap(e))
      setMessage(e.message)
    } finally {
      setSubmitting(false)
    }
  }

  const onSubmit = (e) => {
    e.preventDefault()
    if (form.newPassword !== form.confirm) {
      setErrors({ confirm: '새 비밀번호가 서로 다릅니다.' })
      return
    }
    run(() => sessionApi.changePassword(form.currentPassword, form.newPassword))
  }

  return (
    <AuthLayout labelledBy="pw-heading">
      <h2 id="pw-heading">비밀번호 변경</h2>
      <p className="sub">
        {forced
          ? '첫 로그인입니다. 비밀번호를 변경해야 업무 화면을 이용할 수 있습니다.'
          : '비밀번호를 변경한 지 90일이 지났습니다. 변경하거나 현재 비밀번호를 유지하세요.'}
      </p>

      <form onSubmit={onSubmit} noValidate aria-labelledby="pw-heading">
        <label className="field-label" htmlFor="cur-pw">
          현재 비밀번호
        </label>
        <input className="inp" id="cur-pw" type="password" autoComplete="current-password"
          value={form.currentPassword} onChange={set('currentPassword')} />
        {errors.currentPassword ? <p className="field-error">{errors.currentPassword}</p> : null}

        <label className="field-label" htmlFor="new-pw">
          새 비밀번호
        </label>
        <input className="inp" id="new-pw" type="password" autoComplete="new-password"
          value={form.newPassword} onChange={set('newPassword')} />
        {errors.newPassword ? <p className="field-error">{errors.newPassword}</p> : null}

        <label className="field-label" htmlFor="new-pw2">
          새 비밀번호 확인
        </label>
        <input className="inp" id="new-pw2" type="password" autoComplete="new-password"
          value={form.confirm} onChange={set('confirm')} />
        {errors.confirm ? <p className="field-error">{errors.confirm}</p> : null}

        <button className="btn-login" type="submit" disabled={submitting}>
          {submitting ? '변경 중…' : '변경'}
        </button>
      </form>

      <div className="opts">
        {!forced ? (
          <button type="button" className="link" disabled={submitting} onClick={() => run(sessionApi.keepPassword)}>
            현재 비밀번호 유지
          </button>
        ) : (
          <span />
        )}
        <button type="button" className="link" onClick={signOut}>
          로그아웃
        </button>
      </div>

      {message ? (
        <div className="login-status error" role="alert">
          {message}
        </div>
      ) : null}

      <div className="policy">
        · 8~64자, 영문·숫자·특수문자를 각 1자 이상 포함합니다(공백·한글 불가).
        <br />· 현재 비밀번호와 직전 비밀번호는 다시 쓸 수 없습니다.
      </div>
    </AuthLayout>
  )
}
