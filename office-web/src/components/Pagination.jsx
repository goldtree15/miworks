/**
 * PageResponse 페이지 이동. page는 1부터(docs/api-guide.md 5장).
 * 사용: <Pagination page={data.page} totalPages={data.totalPages} onChange={(page) => setSearch({ page })} />
 */
const WINDOW = 10

export default function Pagination({ page, totalPages, onChange }) {
  if (!totalPages || totalPages <= 1) return null
  const start = Math.floor((page - 1) / WINDOW) * WINDOW + 1
  const end = Math.min(start + WINDOW - 1, totalPages)
  const pages = []
  for (let p = start; p <= end; p += 1) pages.push(p)

  return (
    <nav className="ui-pager" aria-label="페이지 이동">
      <button type="button" disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="이전 페이지">
        ‹
      </button>
      {pages.map((p) => (
        <button
          key={p}
          type="button"
          aria-current={p === page ? 'page' : undefined}
          onClick={() => p !== page && onChange(p)}
        >
          {p}
        </button>
      ))}
      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        aria-label="다음 페이지"
      >
        ›
      </button>
    </nav>
  )
}
