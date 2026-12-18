/**
 * 공통코드 관리 — 그룹에 딸린 코드(상세 _d) 목록·등록·수정·사용 중지.
 * 상세 목록은 ListResponse(페이징 없음, 서버 정렬: 정렬 순서 → 코드). 마스터-상세 화면의 상세 부분 기준이다.
 */
import { useState } from 'react'
import { codeApi } from '../../../api/codes.js'
import { useApiForm, useApiQuery } from '../../../app/api-hooks.js'
import { auditLine } from '../../../app/format.js'
import { useNotice } from '../../../app/notice.jsx'
import CodeSelect, { YnBadge, invalidateCodeOptions } from '../../../components/CodeSelect.jsx'
import Field from '../../../components/Field.jsx'

const EMPTY = { codeCd: '', codeNm: '', codeDesc: '', sortOrd: '' }

/** 서버 정렬과 같게(정렬 순서 → 코드). 저장 응답으로 목록을 고칠 때 쓴다. */
const bySortOrd = (a, b) => a.sortOrd - b.sortOrd || a.codeCd.localeCompare(b.codeCd)

const toForm = (c) => ({ codeCd: c.codeCd, codeNm: c.codeNm, codeDesc: c.codeDesc ?? '', sortOrd: String(c.sortOrd) })

/** 폼 값 → 요청 본문. 빈 설명은 null, 정렬 순서는 숫자(비우면 서버가 REQUIRED로 돌려준다). */
const toBody = (v, useYn) => ({
  codeNm: v.codeNm,
  codeDesc: v.codeDesc === '' ? null : v.codeDesc,
  sortOrd: v.sortOrd === '' ? null : Number(v.sortOrd),
  useYn,
})

export default function CodeItemsPanel({ groupCd, canCreate, canUpdate }) {
  const notice = useNotice()
  const [useYn, setUseYn] = useState('')
  const { data, setData, loading } = useApiQuery(() => codeApi.listCodes(groupCd, { useYn }), [groupCd, useYn])
  const items = data?.items ?? []

  // editing: null(닫힘) | { isNew: true } | 저장된 코드 객체
  const [editing, setEditing] = useState(null)
  const form = useApiForm(EMPTY)
  const isNew = editing?.isNew === true

  const startNew = () => {
    const nextOrd = items.length ? Math.max(...items.map((c) => c.sortOrd)) + 10 : 10
    setEditing({ isNew: true })
    form.reset({ ...EMPTY, sortOrd: String(nextOrd) })
  }

  const startEdit = (c) => {
    setEditing(c)
    form.reset(toForm(c))
  }

  /** 저장 응답 하나로 목록과 폼을 고친다(다시 조회하지 않음, docs/api-guide.md 10장). */
  const applySaved = (saved) => {
    setData((d) => ({
      items: [...(d?.items ?? []).filter((c) => c.codeCd !== saved.codeCd), saved].sort(bySortOrd),
    }))
    setEditing(saved)
    form.reset(toForm(saved))
    invalidateCodeOptions(groupCd)
  }

  const save = async (e) => {
    e.preventDefault()
    const saved = await form.submit((v) =>
      isNew
        ? codeApi.createCode(groupCd, { codeCd: v.codeCd, ...toBody(v, 'Y') })
        : codeApi.updateCode(groupCd, editing.codeCd, toBody(v, editing.useYn)),
    )
    if (!saved) return
    applySaved(saved)
    notice.ok(isNew ? '코드를 등록했습니다.' : '저장했습니다.')
  }

  const toggleUse = async () => {
    const stop = editing.useYn === 'Y'
    if (stop && !window.confirm(`${editing.codeNm}(${editing.codeCd}) 코드를 사용 중지할까요?`)) return
    const saved = await form.submit((v) => codeApi.updateCode(groupCd, editing.codeCd, toBody(v, stop ? 'N' : 'Y')))
    if (!saved) return
    applySaved(saved)
    notice.ok(stop ? '사용 중지했습니다.' : '다시 사용합니다.')
  }

  const canSave = isNew ? canCreate : canUpdate

  return (
    <>
      <section className="ui-panel">
        <div className="ui-panel-head">
          <h2>코드</h2>
          <div className="ui-panel-tools">
            <CodeSelect
              groupCd="YN_CD"
              allLabel="사용 전체"
              aria-label="사용 여부"
              value={useYn}
              onChange={(e) => setUseYn(e.target.value)}
            />
            {canCreate ? (
              <button type="button" className="ui-btn sm primary" onClick={startNew}>
                코드 추가
              </button>
            ) : null}
          </div>
        </div>
        <div className="ui-tbl-wrap">
          <table className="ui-grid">
            <thead>
              <tr>
                <th>코드</th>
                <th>코드명</th>
                <th>설명</th>
                <th className="num">정렬 순서</th>
                <th>사용</th>
              </tr>
            </thead>
            <tbody>
              {!data ? (
                <tr>
                  <td className="ui-empty" colSpan={5}>
                    {loading ? '불러오는 중…' : '목록을 불러오지 못했습니다.'}
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td className="ui-empty" colSpan={5}>
                    등록된 코드가 없습니다.
                  </td>
                </tr>
              ) : (
                items.map((c) => (
                  <tr
                    key={c.codeCd}
                    className={`is-clickable${c.useYn === 'N' ? ' is-off' : ''}${editing?.codeCd === c.codeCd ? ' is-selected' : ''}`}
                    onClick={() => startEdit(c)}
                  >
                    <td>
                      <button type="button" className="ui-sort" onClick={(e) => { e.stopPropagation(); startEdit(c) }}>
                        {c.codeCd}
                      </button>
                    </td>
                    <td>{c.codeNm}</td>
                    <td>{c.codeDesc}</td>
                    <td className="num">{c.sortOrd}</td>
                    <td>
                      <YnBadge value={c.useYn} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {editing ? (
        <section className="ui-panel">
          <div className="ui-panel-head">
            <h2>{isNew ? '코드 추가' : `코드 수정 · ${editing.codeCd}`}</h2>
            <div className="ui-panel-tools">
              {!isNew ? <YnBadge value={editing.useYn} /> : null}
              <button type="button" className="ui-btn sm" onClick={() => setEditing(null)}>
                닫기
              </button>
              {!isNew && canUpdate ? (
                <button
                  type="button"
                  className={`ui-btn sm${editing.useYn === 'Y' ? ' danger' : ''}`}
                  onClick={toggleUse}
                  disabled={form.submitting}
                >
                  {editing.useYn === 'Y' ? '사용 중지' : '사용 복구'}
                </button>
              ) : null}
              {canSave ? (
                <button type="submit" form="code-item-form" className="ui-btn sm primary" disabled={form.submitting}>
                  {isNew ? '등록' : '저장'}
                </button>
              ) : null}
            </div>
          </div>
          <form id="code-item-form" className="ui-panel-body ui-form" onSubmit={save} noValidate>
            <Field label="코드" required={isNew} error={form.errors.codeCd} hint={isNew ? '대문자·숫자·밑줄 20자 이내' : null}>
              <input className="ui-inp" {...form.field('codeCd')} readOnly={!isNew} maxLength={20} autoFocus={isNew} />
            </Field>
            <Field label="코드명" required error={form.errors.codeNm}>
              <input className="ui-inp" {...form.field('codeNm')} readOnly={!canSave} maxLength={50} />
            </Field>
            <Field label="정렬 순서" required error={form.errors.sortOrd} hint="작은 수가 먼저 나옵니다.">
              <input className="ui-inp" type="number" min={0} max={999999} {...form.field('sortOrd')} readOnly={!canSave} />
            </Field>
            <Field label="설명" wide error={form.errors.codeDesc}>
              <textarea className="ui-inp" {...form.field('codeDesc')} readOnly={!canSave} maxLength={1000} />
            </Field>
          </form>
          {!isNew ? <p className="ui-meta ui-panel-body">{auditLine(editing)}</p> : null}
        </section>
      ) : null}
    </>
  )
}
