/**
 * Auth API client for shared GW+ERP login.
 *
 * TODO(auth): Replace stub handling once common tables (tb_cm_user_m) + login
 * endpoint ship. Server must verify password against password_hash only
 * (argon2id/bcrypt). Never send or store plaintext passwords beyond the
 * request body to the auth endpoint. Policy: 8+ chars, eng + digit + special.
 */

const LOGIN_PATH = '/api/auth/login'

/**
 * @param {{ loginId: string, password: string }} credentials
 * @returns {Promise<{ ok: true, data: unknown } | { ok: false, status: number, message: string, stub: boolean }>}
 */
export async function login(credentials) {
  const loginId = credentials.loginId?.trim() ?? ''
  const password = credentials.password ?? ''

  if (!loginId || !password) {
    return {
      ok: false,
      status: 400,
      message: '사용자 ID와 비밀번호를 입력해 주세요.',
      stub: false,
    }
  }

  let response
  try {
    response = await fetch(LOGIN_PATH, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({ loginId, password }),
    })
  } catch {
    return {
      ok: false,
      status: 0,
      message: '서버에 연결할 수 없습니다. office-app(8080) 실행 여부를 확인해 주세요.',
      stub: false,
    }
  }

  if (response.status === 501 || response.status === 404) {
    let message =
      '인증 API가 아직 연결되지 않았습니다. 공통 테이블·시드 머지 후 로그인 API를 연결하세요.'
    try {
      const body = await response.json()
      if (body?.message) message = body.message
    } catch {
      /* keep default */
    }
    return { ok: false, status: response.status, message, stub: true }
  }

  if (!response.ok) {
    let message = '로그인에 실패했습니다.'
    try {
      const body = await response.json()
      if (body?.message) message = body.message
    } catch {
      /* keep default */
    }
    return { ok: false, status: response.status, message, stub: false }
  }

  const data = await response.json().catch(() => ({}))
  return { ok: true, data }
}