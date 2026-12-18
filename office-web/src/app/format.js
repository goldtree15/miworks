/** 화면 표시 형식. 서버 값은 docs/api-guide.md 6장(KST, +09:00). */

/** '2026-12-18T14:02:58+09:00' → '2026-12-18 14:02'. 서버가 이미 KST로 주므로 시간대 변환을 하지 않는다. */
export function formatDt(dt) {
  return dt ? dt.slice(0, 16).replace('T', ' ') : ''
}

/** 등록·수정 정보 한 줄. */
export function auditLine(row) {
  if (!row) return ''
  const reg = `등록 ${row.regId ?? ''} ${formatDt(row.regDt)}`
  return row.updDt ? `${reg} · 수정 ${row.updId ?? ''} ${formatDt(row.updDt)}` : reg
}
