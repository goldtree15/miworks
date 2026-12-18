/**
 * 공통코드 관리 — 코드 그룹 목록(기준 화면: 목록·검색·정렬·페이징).
 * 새 목록 화면은 이 파일을 복사해 API 모듈·컬럼·검색 조건만 바꾼다(docs/react-screen-template.md 7장).
 * 계약: docs/api/office-code.openapi.yaml · 메뉴: CM_CODE(/cm/codes)
 */
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { codeApi } from '../../../api/codes.js'
import { useApiQuery, useListSearch } from '../../../app/api-hooks.js'
import { formatDt } from '../../../app/format.js'
import { useMenuAuth } from '../../../app/session.jsx'
import CodeSelect, { YnBadge } from '../../../components/CodeSelect.jsx'
import Pagination from '../../../components/Pagination.jsx'
import PageSlot from '../../../layouts/PageSlot.jsx'

import { MENU_CD } from './menu.js'

/** 검색 조건 기본값 = 서버 기본값. 주소에는 기본값과 다른 것만 남는다. */
const SEARCH_DEFAULTS = { keyword: '', useYn: '', page: 1, size: 20, sort: 'groupCd,asc' }

/** 정렬 가능한 컬럼(서버 허용 목록과 같게). */
const COLUMNS = [
  { field: 'groupCd', label: '그룹 코드', sortable: true },
  { field: 'groupNm', label: '그룹명', sortable: true },
  { field: 'useYn', label: '사용', sortable: true },
  { field: 'updId', label: '수정자' },
  { field: 'updDt', label: '수정 일시', sortable: true },
]

export default function CodeGroupListPage() {
  const navigate = useNavigate()
  // 상세에서 [목록]을 누르면 같은 검색 조건·페이지로 돌아오도록 현재 쿼리를 넘긴다.
  const { search: listQuery } = useLocation()
  const linkState = { listQuery }
  const { canCreate } = useMenuAuth(MENU_CD)
  const [search, setSearch] = useListSearch(SEARCH_DEFAULTS)
  // 입력 중인 검색어는 [조회]를 눌러야 반영한다.
  const [draft, setDraft] = useState({ keyword: search.keyword, useYn: search.useYn })
  // 뒤로 가기 등으로 주소의 조건이 바뀌면 입력칸도 맞춘다(렌더 중 비교, effect 없이).
  const [draftOf, setDraftOf] = useState(search)
  if (draftOf.keyword !== search.keyword || draftOf.useYn !== search.useYn) {
    setDraftOf(search)
    setDraft({ keyword: search.keyword, useYn: search.useYn })
  }

  const { data, loading } = useApiQuery(() => codeApi.searchGroups(search), [search])

  const onSubmit = (e) => {
    e.preventDefault()
    setSearch({ ...draft, keyword: draft.keyword.trim(), page: 1 })
  }

  const [sortField, sortDir] = search.sort.split(',')
  const toggleSort = (field) =>
    setSearch({ sort: `${field},${sortField === field && sortDir === 'asc' ? 'desc' : 'asc'}`, page: 1 })

  return (
    <PageSlot
      crumb="시스템관리 › 공통코드관리"
      title="공통코드 관리"
      description="코드 그룹을 선택하면 그룹 정보와 코드를 관리합니다. 삭제 대신 사용 중지합니다."
      actions={
        canCreate ? (
          <button type="button" className="ui-btn primary" onClick={() => navigate('new', { state: linkState })}>
            그룹 등록
          </button>
        ) : null
      }
    >
      <form className="ui-filters" onSubmit={onSubmit} role="search">
        <label>
          검색어
          <input
            className="ui-inp"
            value={draft.keyword}
            maxLength={50}
            placeholder="그룹 코드·그룹명"
            onChange={(e) => setDraft((d) => ({ ...d, keyword: e.target.value }))}
          />
        </label>
        <label>
          사용
          <CodeSelect
            groupCd="YN_CD"
            allLabel="전체"
            value={draft.useYn}
            onChange={(e) => setDraft((d) => ({ ...d, useYn: e.target.value }))}
          />
        </label>
        <button type="submit" className="ui-btn">
          조회
        </button>
      </form>

      <section className="ui-panel">
        <div className="ui-tbl-wrap">
          <table className="ui-grid">
            <thead>
              <tr>
                {COLUMNS.map((c) => (
                  <th key={c.field} aria-sort={sortField === c.field ? (sortDir === 'asc' ? 'ascending' : 'descending') : undefined}>
                    {c.sortable ? (
                      <button type="button" className="ui-sort" onClick={() => toggleSort(c.field)}>
                        {c.label}
                        {sortField === c.field ? (sortDir === 'asc' ? ' ▲' : ' ▼') : ''}
                      </button>
                    ) : (
                      c.label
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {!data ? (
                <tr>
                  <td className="ui-empty" colSpan={COLUMNS.length}>
                    {loading ? '불러오는 중…' : '목록을 불러오지 못했습니다.'}
                  </td>
                </tr>
              ) : data.items.length === 0 ? (
                <tr>
                  <td className="ui-empty" colSpan={COLUMNS.length}>
                    조건에 맞는 코드 그룹이 없습니다.
                  </td>
                </tr>
              ) : (
                data.items.map((g) => (
                  <tr
                    key={g.groupCd}
                    className={`is-clickable${g.useYn === 'N' ? ' is-off' : ''}`}
                    onClick={() => navigate(encodeURIComponent(g.groupCd), { state: linkState })}
                  >
                    <td>
                      <Link to={encodeURIComponent(g.groupCd)} state={linkState} onClick={(e) => e.stopPropagation()}>
                        {g.groupCd}
                      </Link>
                    </td>
                    <td>{g.groupNm}</td>
                    <td>
                      <YnBadge value={g.useYn} />
                    </td>
                    <td>{g.updId}</td>
                    <td>{formatDt(g.updDt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="ui-panel-foot">
          <span>{data ? `전체 ${data.totalCount}건` : ''}</span>
          {data ? (
            <Pagination page={data.page} totalPages={data.totalPages} onChange={(page) => setSearch({ page })} />
          ) : null}
        </div>
      </section>
    </PageSlot>
  )
}
