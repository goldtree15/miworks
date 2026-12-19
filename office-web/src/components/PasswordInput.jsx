import { useCallback, useEffect, useState } from 'react'
import './PasswordInput.css'

/**
 * 비밀번호 입력칸. 보기 아이콘을 누르고 있는 동안만 글자가 보이고, 손을 떼면 다시 가린다.
 * 클릭만으로 표시 상태가 고정되지 않는다. 값은 로그·저장소에 남기지 않는다.
 */
export default function PasswordInput({ id, className = 'inp', ...props }) {
  const [revealed, setRevealed] = useState(false)

  const reveal = useCallback(() => setRevealed(true), [])
  const conceal = useCallback(() => setRevealed(false), [])

  useEffect(() => {
    if (!revealed) return undefined
    const hide = () => conceal()
    window.addEventListener('pointerup', hide)
    window.addEventListener('pointercancel', hide)
    window.addEventListener('blur', hide)
    return () => {
      window.removeEventListener('pointerup', hide)
      window.removeEventListener('pointercancel', hide)
      window.removeEventListener('blur', hide)
    }
  }, [revealed, conceal])

  return (
    <div className="pw-wrap">
      <input {...props} id={id} className={className} type={revealed ? 'text' : 'password'} />
      <button
        type="button"
        className="pw-toggle"
        aria-label="누르고 있는 동안 비밀번호 보기"
        aria-controls={id}
        title="누르고 있는 동안 비밀번호 보기"
        onPointerDown={(event) => {
          if (event.pointerType === 'mouse' && event.button !== 0) return
          event.preventDefault()
          event.currentTarget.setPointerCapture?.(event.pointerId)
          reveal()
        }}
        onPointerUp={conceal}
        onPointerCancel={conceal}
        onLostPointerCapture={conceal}
        onKeyDown={(event) => {
          if (event.key === ' ' || event.key === 'Enter') {
            event.preventDefault()
            reveal()
          }
        }}
        onKeyUp={(event) => {
          if (event.key === ' ' || event.key === 'Enter') conceal()
        }}
        onBlur={conceal}
        onContextMenu={(event) => event.preventDefault()}
      >
        {revealed ? <EyeOffIcon /> : <EyeIcon />}
      </button>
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
