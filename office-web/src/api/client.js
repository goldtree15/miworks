/**
 * office-app 공통 API 클라이언트. 모든 화면은 이 파일로만 API를 부른다(fetch 직접 호출 금지).
 * 규칙: docs/api-guide.md 1부(오류 4장, 목록 5장, 일시 6장, 인증·CSRF 7장).
 *
 * - 세션 쿠키 방식: credentials 'same-origin', 토큰 저장 없음
 * - 상태 변경(POST·PUT·PATCH·DELETE)에 X-XSRF-TOKEN 헤더 자동 첨부, 쿠키가 없으면 먼저 발급
 * - CSRF 쿠키가 없으면 앱 시작 때 GET /api/auth/csrf 1회(ensureCsrfOnStart)
 * - 403 CSRF_INVALID면 토큰을 다시 받아 1회 재시도
 * - 401 → onUnauthenticated, 403 PASSWORD_CHANGE_REQUIRED → onPasswordChangeRequired (setApiHandlers로 등록)
 * - 실패는 ApiError로 throw: { status, code, message, fieldErrors }
 */

const CSRF_COOKIE = 'XSRF-TOKEN'
const CSRF_HEADER = 'X-XSRF-TOKEN'
const CSRF_PATH = '/api/auth/csrf'
const UNSAFE = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])

/** 서버 ApiError 본문을 그대로 담는 오류. 화면 분기는 code로 한다. */
export class ApiError extends Error {
  constructor(status, body) {
    super(body?.message || '처리 중 오류가 발생했습니다.')
    this.name = 'ApiError'
    this.status = status
    this.code = body?.code || (status === 0 ? 'NETWORK_ERROR' : 'INTERNAL_ERROR')
    this.fieldErrors = Array.isArray(body?.fieldErrors) ? body.fieldErrors : []
  }
}

const handlers = {
  onUnauthenticated: () => {},
  onPasswordChangeRequired: () => {},
}

/** 앱 시작 때 한 번 등록한다. 예: 401이면 현재 경로를 기억하고 /login으로 이동. */
export function setApiHandlers(next) {
  Object.assign(handlers, next)
}

function readCookie(name) {
  const hit = document.cookie.split('; ').find((c) => c.startsWith(`${name}=`))
  return hit ? decodeURIComponent(hit.slice(name.length + 1)) : null
}

/** CSRF 쿠키를 새로 받는다(로그인 전에도 가능). */
export async function refreshCsrf() {
  await fetch(CSRF_PATH, { credentials: 'same-origin' })
  return readCookie(CSRF_COOKIE)
}

let csrfStartOnce = null

/** 앱 시작: CSRF 쿠키가 없으면 GET /api/auth/csrf를 1회 호출한다(docs/api-guide.md 7장). */
export function ensureCsrfOnStart() {
  if (readCookie(CSRF_COOKIE)) return Promise.resolve(readCookie(CSRF_COOKIE))
  if (!csrfStartOnce) {
    csrfStartOnce = refreshCsrf().catch(() => {
      csrfStartOnce = null
      return null
    })
  }
  return csrfStartOnce
}

/** 검색 조건 객체 → 쿼리 문자열. null·undefined·'' 는 뺀다. */
export function toQuery(params = {}) {
  const q = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v !== null && v !== undefined && v !== '') q.append(k, String(v))
  })
  const s = q.toString()
  return s ? `?${s}` : ''
}

/** fieldErrors → { 필드: 문구 } (입력칸 아래 표시용). */
export function fieldErrorMap(error) {
  const map = {}
  ;(error?.fieldErrors || []).forEach((f) => {
    if (!map[f.field]) map[f.field] = f.message
  })
  return map
}

async function request(method, url, body, retried = false) {
  const headers = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (UNSAFE.has(method)) {
    headers[CSRF_HEADER] = readCookie(CSRF_COOKIE) || (await refreshCsrf()) || ''
  }

  let res
  try {
    res = await fetch(url, {
      method,
      headers,
      credentials: 'same-origin',
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, { message: '서버에 연결할 수 없습니다. office-app(8080) 실행 여부를 확인해 주세요.' })
  }

  if (res.status === 204) return null
  const data = await res.json().catch(() => null)
  if (res.ok) return data

  const error = new ApiError(res.status, data)
  if (error.code === 'CSRF_INVALID' && !retried) {
    await refreshCsrf()
    return request(method, url, body, true)
  }
  if (error.status === 401) handlers.onUnauthenticated(error)
  if (error.code === 'PASSWORD_CHANGE_REQUIRED') handlers.onPasswordChangeRequired(error)
  throw error
}

export const http = {
  get: (url, params) => request('GET', url + toQuery(params)),
  post: (url, body = {}) => request('POST', url, body),
  put: (url, body = {}) => request('PUT', url, body),
}
