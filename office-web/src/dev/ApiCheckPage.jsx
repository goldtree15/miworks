/**
 * 개발 모드 전용 화면-API 연계 확인 페이지(/dev/api-check). 운영 빌드에는 들어가지 않는다(App.jsx).
 * 공통 클라이언트(api/client.js) 사용법 예시다. 실제 업무 화면 디자인과는 무관하다.
 */
import { useEffect, useState } from 'react'
import { ApiError, fieldErrorMap, setApiHandlers } from '../api/client.js'
import { codeApi } from '../api/codes.js'
import { sessionApi } from '../api/session.js'
import PasswordInput from '../components/PasswordInput.jsx'

const box = { border: '1px solid #ccc', borderRadius: 6, padding: 12, margin: '12px 0' }
const err = { color: '#b00020', fontSize: 13 }

function ErrorText({ error }) {
  if (!error) return null
  return (
    <p style={err} data-testid="error">
      [{error.status} {error.code}] {error.message}
    </p>
  )
}

export default function ApiCheckPage() {
  const [log, setLog] = useState([])
  const [user, setUser] = useState(null)
  const [error, setError] = useState(null)
  const [login, setLogin] = useState({ loginId: 'admin', password: '' })
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' })
  const [menus, setMenus] = useState([])
  const [search, setSearch] = useState({ keyword: '', useYn: '', page: 1, size: 5, sort: 'groupCd,asc' })
  const [page, setPage] = useState(null)
  const [ynOptions, setYnOptions] = useState([])
  const [form, setForm] = useState({ groupCd: '', groupNm: '', useYn: 'Y' })
  const [formErrors, setFormErrors] = useState({})

  const record = (label, value) =>
    setLog((l) => [{ at: new Date().toLocaleTimeString(), label, value }, ...l].slice(0, 20))

  /** 모든 호출을 같은 방식으로 감싼다: 성공은 기록, 실패는 ApiError로 표시. */
  const run = async (label, fn) => {
    setError(null)
    try {
      const result = await fn()
      record(label, result)
      return result
    } catch (e) {
      if (!(e instanceof ApiError)) throw e
      setError(e)
      record(`${label} 실패`, { status: e.status, code: e.code, message: e.message, fieldErrors: e.fieldErrors })
      return undefined
    }
  }

  useEffect(() => {
    setApiHandlers({
      onUnauthenticated: () => setUser(null),
      onPasswordChangeRequired: () => record('알림', '비밀번호를 먼저 변경해야 합니다.'),
    })
    sessionApi.me().then(setUser).catch(() => setUser(null))
  }, [])

  const doLogin = async () => setUser((await run('로그인', () => sessionApi.login(login.loginId, login.password))) ?? null)
  const doLogout = async () => {
    await run('로그아웃', sessionApi.logout)
    setUser(null)
    setMenus([])
    setPage(null)
  }
  const doChangePw = async () => {
    const u = await run('비밀번호 변경', () => sessionApi.changePassword(pw.currentPassword, pw.newPassword))
    if (u) setUser(u)
  }
  const loadMenus = async () => setMenus((await run('내 메뉴', sessionApi.menus))?.items ?? [])
  const loadGroups = async (next = search) => {
    const r = await run('코드 그룹 목록', () => codeApi.searchGroups(next))
    if (r) setPage(r)
  }
  const loadYn = async () => setYnOptions((await run('YN_CD 선택값', () => codeApi.options('YN_CD')))?.items ?? [])
  const createGroup = async () => {
    setFormErrors({})
    setError(null)
    try {
      const g = await codeApi.createGroup(form)
      record('코드 그룹 등록', g)
      setForm({ groupCd: '', groupNm: '', useYn: 'Y' })
      loadGroups()
    } catch (e) {
      if (!(e instanceof ApiError)) throw e
      setError(e)
      setFormErrors(fieldErrorMap(e)) // 입력칸 아래에 표시
      record('코드 그룹 등록 실패', { code: e.code, fieldErrors: e.fieldErrors })
    }
  }
  const toggleUse = async (g) => {
    const next = await run('사용 여부 변경', () =>
      codeApi.updateGroup(g.groupCd, { groupNm: g.groupNm, useYn: g.useYn === 'Y' ? 'N' : 'Y' }))
    if (next) loadGroups()
  }

  const codeMenu = menus.find((m) => m.menuCd === 'CM_CODE')

  return (
    <div style={{ maxWidth: 960, margin: '0 auto', padding: 16, fontFamily: 'sans-serif' }}>
      <h1>API 연계 확인 (개발 전용)</h1>
      <ErrorText error={error} />

      <section style={box}>
        <h2>1. 세션</h2>
        {user ? (
          <div data-testid="session">
            {user.loginId} ({user.userNm}) · 역할 {user.roleCds.join(',')} · 모듈 {user.moduleCds.join(',')} · pwInitYn{' '}
            {user.pwInitYn} · pwExpiredYn {user.pwExpiredYn} <button onClick={doLogout}>로그아웃</button>
          </div>
        ) : (
          <div>
            <input aria-label="loginId" value={login.loginId} onChange={(e) => setLogin({ ...login, loginId: e.target.value })} />
            <PasswordInput aria-label="password" className="" value={login.password}
              onChange={(e) => setLogin({ ...login, password: e.target.value })} />
            <button onClick={doLogin}>로그인</button>
          </div>
        )}
        {user?.pwInitYn === 'Y' && (
          <div data-testid="pw-change">
            <p>첫 로그인: 비밀번호를 변경해야 다른 API를 쓸 수 있습니다(PASSWORD_CHANGE_REQUIRED).</p>
            <PasswordInput aria-label="currentPassword" className="" value={pw.currentPassword}
              onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} />
            <PasswordInput aria-label="newPassword" className="" value={pw.newPassword}
              onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} />
            <button onClick={doChangePw}>비밀번호 변경</button>
          </div>
        )}
      </section>

      <section style={box}>
        <h2>2. 내 메뉴 <button onClick={loadMenus}>불러오기</button></h2>
        <table data-testid="menus">
          <tbody>
            {menus.map((m) => (
              <tr key={m.menuCd}>
                <td>{m.menuCd}</td><td>{m.menuNm}</td><td>{m.menuUri}</td>
                <td>R{m.readYn} C{m.createYn} U{m.updateYn} D{m.deleteYn}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section style={box}>
        <h2>3. 공통코드 그룹</h2>
        <div>
          <input aria-label="keyword" placeholder="검색어" value={search.keyword}
            onChange={(e) => setSearch({ ...search, keyword: e.target.value })} />
          <select aria-label="useYnFilter" value={search.useYn} onChange={(e) => setSearch({ ...search, useYn: e.target.value })}>
            <option value="">전체</option>
            {ynOptions.map((o) => <option key={o.codeCd} value={o.codeCd}>{o.codeNm}</option>)}
          </select>
          <button onClick={() => { const s = { ...search, page: 1 }; setSearch(s); loadGroups(s) }}>조회</button>
          <button onClick={loadYn}>YN_CD 선택값 불러오기</button>
          <button onClick={() => loadGroups({ ...search, sort: 'group_cd,asc' })}>잘못된 정렬로 조회(400 확인)</button>
        </div>
        {page && (
          <div data-testid="groups">
            <p>
              {page.totalCount}건 · {page.page}/{page.totalPages} 페이지{' '}
              <button disabled={page.page <= 1} onClick={() => { const s = { ...search, page: page.page - 1 }; setSearch(s); loadGroups(s) }}>이전</button>
              <button disabled={page.page >= page.totalPages} onClick={() => { const s = { ...search, page: page.page + 1 }; setSearch(s); loadGroups(s) }}>다음</button>
            </p>
            <table>
              <tbody>
                {page.items.map((g) => (
                  <tr key={g.groupCd}>
                    <td>{g.groupCd}</td><td>{g.groupNm}</td><td>{g.useYn}</td><td>{g.updDt}</td>
                    <td>{codeMenu?.updateYn === 'Y' && <button onClick={() => toggleUse(g)}>사용 여부 전환</button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {codeMenu?.createYn === 'Y' && (
          <div data-testid="create-form">
            <h3>그룹 등록</h3>
            <label>groupCd <input aria-label="groupCd" value={form.groupCd} onChange={(e) => setForm({ ...form, groupCd: e.target.value })} /></label>
            <span style={err} data-testid="err-groupCd">{formErrors.groupCd}</span>
            <label> groupNm <input aria-label="groupNm" value={form.groupNm} onChange={(e) => setForm({ ...form, groupNm: e.target.value })} /></label>
            <span style={err} data-testid="err-groupNm">{formErrors.groupNm}</span>
            <select aria-label="useYn" value={form.useYn} onChange={(e) => setForm({ ...form, useYn: e.target.value })}>
              <option value="Y">Y</option><option value="N">N</option>
            </select>
            <button onClick={createGroup}>등록</button>
          </div>
        )}
        {!codeMenu && <p>등록 버튼은 내 메뉴의 CM_CODE createYn이 Y일 때만 보입니다(먼저 내 메뉴를 불러오세요).</p>}
      </section>

      <section style={box}>
        <h2>4. 호출 기록(최근 20건)</h2>
        <pre data-testid="log" style={{ fontSize: 12, whiteSpace: 'pre-wrap' }}>
          {log.map((l) => `${l.at} ${l.label}\n${JSON.stringify(l.value, null, 2)}`).join('\n\n')}
        </pre>
      </section>
    </div>
  )
}
