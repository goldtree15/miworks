/**
 * 화면 공통 알림(오른쪽 위). 저장 완료·권한 없음·서버 오류처럼 입력칸에 붙지 않는 메시지를 보여 준다.
 * 사용: const notice = useNotice(); notice.ok('저장했습니다.'); notice.error(e.message)
 */
import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'

const NoticeContext = createContext(null)
const AUTO_CLOSE_MS = 4000

export function NoticeProvider({ children }) {
  const [items, setItems] = useState([])
  const seq = useRef(0)

  const close = useCallback((id) => setItems((list) => list.filter((n) => n.id !== id)), [])

  const push = useCallback(
    (kind, message) => {
      const id = ++seq.current
      setItems((list) => [...list.slice(-2), { id, kind, message }])
      setTimeout(() => close(id), AUTO_CLOSE_MS)
    },
    [close],
  )

  const api = useMemo(
    () => ({ ok: (m) => push('ok', m), error: (m) => push('error', m) }),
    [push],
  )

  return (
    <NoticeContext.Provider value={api}>
      {children}
      <div className="ui-notice-stack" aria-live="polite">
        {items.map((n) => (
          <div key={n.id} className={`ui-notice ${n.kind}`} role={n.kind === 'error' ? 'alert' : 'status'}>
            <span>{n.message}</span>
            <button type="button" aria-label="알림 닫기" onClick={() => close(n.id)}>
              ×
            </button>
          </div>
        ))}
      </div>
    </NoticeContext.Provider>
  )
}

export function useNotice() {
  const ctx = useContext(NoticeContext)
  if (!ctx) throw new Error('useNotice는 NoticeProvider 안에서만 쓴다.')
  return ctx
}
