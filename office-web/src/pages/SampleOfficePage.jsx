import { useState } from 'react'
import OfficeShell from '../layouts/OfficeShell.jsx'
import PageSlot from '../layouts/PageSlot.jsx'
import '../styles/sample.css'

const ROWS = [
  { no: 'S-001', name: '샘플 항목 A', owner: '담당 예시', status: '작성중' },
  { no: 'S-002', name: '샘플 항목 B', owner: '담당 예시', status: '확인중' },
  { no: 'S-003', name: '샘플 항목 C', owner: '담당 예시', status: '완료' },
]

export default function SampleOfficePage() {
  const [query, setQuery] = useState('')
  const filtered = ROWS.filter((row) =>
    `${row.no} ${row.name}`.toLowerCase().includes(query.trim().toLowerCase()),
  )

  return (
    <OfficeShell activeKey="list">
      <PageSlot
        crumb="샘플 › 목록"
        title="목록 샘플"
        description="기준일 2026.12.18 · 레이아웃 확인용 가짜 데이터"
        actions={
          <>
            <button type="button" className="sample-btn">
              엑셀
            </button>
            <button type="button" className="sample-btn primary">
              등록
            </button>
          </>
        }
      >
        <div className="sample-filters">
          <label>
            검색
            <input
              className="sample-inp"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="번호·이름"
            />
          </label>
          <button type="button" className="sample-btn">
            조회
          </button>
        </div>

        <section className="sample-panel">
          <div className="sample-tbl-wrap">
            <table className="sample-grid">
              <thead>
                <tr>
                  <th>번호</th>
                  <th>이름</th>
                  <th>담당</th>
                  <th>상태</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={4}>검색 결과가 없습니다.</td>
                  </tr>
                ) : (
                  filtered.map((row) => (
                    <tr key={row.no}>
                      <td>{row.no}</td>
                      <td>{row.name}</td>
                      <td>{row.owner}</td>
                      <td>{row.status}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
        <p className="sample-note">
          PC는 최소 1280px, 768px 미만은 햄버거·하단 탭입니다. 이 샘플은 셸
          확인용이며 실제 업무 화면이 아닙니다.
        </p>
      </PageSlot>
    </OfficeShell>
  )
}
