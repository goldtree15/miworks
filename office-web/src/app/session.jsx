/**
 * 로그인 세션·내 메뉴 상태(docs/api-guide.md 7·8장).
 *
 * - AppRoot: 모든 라우트의 바깥. 알림·세션을 제공하고 공통 클라이언트의 401·비밀번호 변경 처리를 등록한다.
 * - OfficeRoute: 로그인 후 업무 화면의 바깥. 세션 확인 → OfficeShell(내 메뉴) → 경로 권한 가드 → 페이지.
 * - useMenuAuth(menuCd): 버튼 노출용 권한(canCreate·canUpdate). 최종 검사는 서버가 한다.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { ensureCsrfOnStart, setApiHandlers } from '../api/client.js'
import { sessionApi } from '../api/session.js'
import OfficeShell from '../layouts/OfficeShell.jsx'
import { NoticeProvider } from './notice.jsx'
import '../styles/ui.css'

const SessionContext = createContext(null)

/** 로그인 후 돌아갈 경로를 쿼리로 넘긴다. */
export function loginPath(next) {
  return next && next !== '/login' ? `/login?next=${encodeURIComponent(next)}` : '/login'
}

function currentPath() {
  return window.location.pathname + window.location.search
}

export function AppRoot() {
  const navigate = useNavigate()
  // status: 'unknown'(확인 전) | 'in' | 'out'
  const [state, setState] = useState({ status: 'unknown', user: null, menus: [] })

  const clear = useCallback(() => setState({ status: 'out', user: null, menus: [] }), [])

  const reloadMenus = useCallback(async () => {
    const r = await sessionApi.menus()
    setState((s) => ({ ...s, menus: r.items }))
    return r.items
  }, [])

  /** 로그인·비밀번호 변경 응답(LoginUser)을 반영한다. 비밀번호 변경 전이면 메뉴를 부르지 않는다. */
  const signIn = useCallback(async (user) => {
    const menus = user.pwInitYn === 'Y' ? [] : (await sessionApi.menus()).items
    setState({ status: 'in', user, menus })
    return menus
  }, [])

  /** 앱 진입 때 세션 확인. 401이면 'out'. */
  const restore = useCallback(async () => {
    try {
      await signIn(await sessionApi.me())
    } catch {
      clear()
    }
  }, [signIn, clear])

  /** 로그아웃 후 페이지를 새로 읽어 메모리의 사용자·메뉴·화면 데이터를 모두 지운다. */
  const signOut = useCallback(async () => {
    try {
      await sessionApi.logout()
    } catch {
      /* 이미 만료된 세션이어도 로그인 화면으로 간다 */
    }
    window.location.replace('/login')
  }, [])

  useEffect(() => {
    // docs/api-guide.md 7장: CSRF 쿠키가 없으면 앱 시작 때 GET /api/auth/csrf 1회
    ensureCsrfOnStart().catch(() => {})
    setApiHandlers({
      onUnauthenticated: () => {
        clear()
        if (window.location.pathname !== '/login') navigate(loginPath(currentPath()), { replace: true })
      },
      onPasswordChangeRequired: () => {
        if (window.location.pathname !== '/password') navigate('/password', { replace: true })
      },
    })
  }, [clear, navigate])

  const value = useMemo(
    () => ({ ...state, restore, signIn, signOut, reloadMenus }),
    [state, restore, signIn, signOut, reloadMenus],
  )

  return (
    <NoticeProvider>
      <SessionContext.Provider value={value}>
        <Outlet />
      </SessionContext.Provider>
    </NoticeProvider>
  )
}

export function useSession() {
  const ctx = useContext(SessionContext)
  if (!ctx) throw new Error('useSession은 AppRoot 안에서만 쓴다.')
  return ctx
}

/** 메뉴 하나의 행위별 권한. 버튼 노출에만 쓴다(서버가 다시 검사한다). */
export function useMenuAuth(menuCd) {
  const { menus } = useSession()
  return useMemo(() => {
    const m = menus.find((x) => x.menuCd === menuCd)
    return {
      menu: m ?? null,
      canRead: m?.readYn === 'Y',
      canCreate: m?.createYn === 'Y',
      canUpdate: m?.updateYn === 'Y',
    }
  }, [menus, menuCd])
}

/** 경로가 메뉴 URI와 같거나 그 아래(/cm/codes, /cm/codes/YN_CD)인지. */
function underUri(pathname, uri) {
  return !!uri && (pathname === uri || pathname.startsWith(`${uri}/`))
}

/** 응답 순서(sysCd → sortOrd)를 유지하며 상위 메뉴를 그룹 제목, 하위 메뉴를 링크로 만든다. */
function toShellMenu(menus) {
  const roots = menus.filter((m) => !m.upperMenuCd)
  const out = []
  roots.forEach((root) => {
    const children = menus.filter((m) => m.upperMenuCd === root.menuCd && m.menuUri)
    if (children.length === 0) return
    out.push({ group: root.menuNm })
    children.forEach((c) => out.push({ key: c.menuCd, label: c.menuNm, to: c.menuUri }))
  })
  return out
}

export function OfficeRoute() {
  const session = useSession()
  const { pathname, search } = useLocation()
  const { status, user, menus, restore, signOut } = session

  useEffect(() => {
    if (status === 'unknown') restore()
  }, [status, restore])

  if (status === 'unknown') return <div className="ui-state">불러오는 중…</div>
  if (status === 'out') return <Navigate to={loginPath(pathname + search)} replace />
  // LoginPage와 같음: 첫 로그인·90일 경과는 /password. 90일은 유지 가능(PasswordChangePage).
  if (user.pwInitYn === 'Y' || user.pwExpiredYn === 'Y') return <Navigate to="/password" replace />

  const shellMenu = toShellMenu(menus)
  // 가장 구체적인(긴) 메뉴 URI를 현재 메뉴로 본다(/cm/codes/X → CM_CODE, /cm → CM_HOME).
  const active = menus
    .filter((m) => underUri(pathname, m.menuUri))
    .sort((a, b) => b.menuUri.length - a.menuUri.length)[0]

  let body = <Outlet />
  if (user.moduleCds.length === 0) {
    body = (
      <div className="ui-state">
        <h2>사용 권한이 없습니다</h2>
        <p>업무 모듈 사용 권한이 없거나 회수되었습니다. 인사담당자에게 사용 권한을 요청해 주세요.</p>
      </div>
    )
  } else if (!active) {
    body = (
      <div className="ui-state">
        <h2>권한이 없는 화면입니다</h2>
        <p>왼쪽 메뉴에서 이용할 수 있는 화면을 골라 주세요.</p>
      </div>
    )
  }

  return (
    <OfficeShell
      menu={shellMenu}
      activeKey={active?.menuCd}
      userLabel={user.userNm}
      userMeta={user.deptCd ?? user.loginId}
      homeTo={shellMenu.find((m) => m.to)?.to ?? '/'}
      onLogout={signOut}
      menuNote={null}
    >
      {body}
    </OfficeShell>
  )
}
