import { Link } from 'react-router-dom'

export default function HomePage() {
  return (
    <main
      style={{
        minHeight: '100svh',
        display: 'grid',
        placeItems: 'center',
        padding: 24,
        fontFamily: 'var(--kr)',
        color: 'var(--ink)',
        background: 'var(--bg)',
        textAlign: 'center',
      }}
    >
      <div>
        <h1 style={{ margin: '0 0 8px', fontSize: 28 }}>miworks office</h1>
        <p style={{ margin: '0 0 20px', color: 'var(--muted)', fontSize: 14 }}>
          사내 시스템 (그룹웨어 · ERP) 스캐폴드
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link
            to="/login"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: 40,
              padding: '0 18px',
              background: 'var(--ink)',
              color: '#fff',
              borderRadius: 4,
              fontWeight: 600,
              fontSize: 14,
              textDecoration: 'none',
            }}
          >
            로그인
          </Link>
          <Link
            to="/sample"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: 40,
              padding: '0 18px',
              border: '1px solid var(--line-2)',
              background: 'var(--paper)',
              color: 'var(--ink)',
              borderRadius: 4,
              fontWeight: 600,
              fontSize: 14,
              textDecoration: 'none',
            }}
          >
            화면 샘플
          </Link>
        </div>
      </div>
    </main>
  )
}