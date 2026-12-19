/**
 * 로그인 세션 API(계약: docs/api/office-auth.openapi.yaml). 공통 클라이언트를 쓴다.
 * 응답 LoginUser: { loginId, userNm, deptCd, roleCds, moduleCds, pwInitYn, pwExpiredYn }
 */
import { http } from './client.js'

export const sessionApi = {
  /** 로그인. 성공하면 세션·CSRF 쿠키가 바뀐다. pwInitYn === 'Y'면 비밀번호 변경 화면으로. */
  login: (loginId, password) => http.post('/api/auth/login', { loginId, password }),
  /** 앱 진입 시 세션 확인. 401이면 로그인 화면. */
  me: () => http.get('/api/auth/me'),
  logout: () => http.post('/api/auth/logout'),
  changePassword: (currentPassword, newPassword) =>
    http.post('/api/auth/password', { currentPassword, newPassword }),
  keepPassword: () => http.post('/api/auth/password/keep'),
  /** 내 메뉴와 메뉴별 권한 { items: [{ menuCd, upperMenuCd, menuUri, readYn, createYn, updateYn, deleteYn, ... }] } */
  menus: () => http.get('/api/auth/menus'),
}
