/**
 * 공통코드 관리 — 코드 그룹 등록·상세(기준 화면: 단건 조회·등록·수정·사용 중지·오류 표시).
 * 경로: /cm/codes/new(등록), /cm/codes/:groupCd(상세·수정). 상세(_d)인 코드는 CodeItemsPanel이 맡는다.
 * 새 마스터 화면은 이 파일을 복사해 API 모듈·필드만 바꾼다(docs/react-screen-template.md 7장).
 */
import { useEffect } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { codeApi } from '../../../api/codes.js'
import { useApiForm, useApiQuery } from '../../../app/api-hooks.js'
import { auditLine } from '../../../app/format.js'
import { useNotice } from '../../../app/notice.jsx'
import { useMenuAuth } from '../../../app/session.jsx'
import { YnBadge, invalidateCodeOptions } from '../../../components/CodeSelect.jsx'
import Field from '../../../components/Field.jsx'
import PageSlot from '../../../layouts/PageSlot.jsx'
import CodeItemsPanel from './CodeItemsPanel.jsx'
import { MENU_CD } from './menu.js'

const EMPTY = { groupCd: '', groupNm: '' }

export default function CodeGroupDetailPage() {
  const { groupCd } = useParams()
  const isNew = !groupCd
  const navigate = useNavigate()
  const location = useLocation()
  const notice = useNotice()
  const { canCreate, canUpdate } = useMenuAuth(MENU_CD)
  const backTo = `/cm/codes${location.state?.listQuery ?? ''}`
  const goList = () => navigate(backTo)

  const form = useApiForm(EMPTY)
  const { data: group, setData: setGroup } = useApiQuery(() => codeApi.getGroup(groupCd), [groupCd], {
    enabled: !isNew,
    onNotFound: () => navigate(backTo, { replace: true }),
  })

  // 조회·저장 응답이 바뀌면 폼을 그 값으로 맞춘다.
  const { reset } = form
  useEffect(() => {
    reset(group ? { groupCd: group.groupCd, groupNm: group.groupNm } : EMPTY)
  }, [group, reset])

  const canSave = isNew ? canCreate : canUpdate

  const save = async (e) => {
    e.preventDefault()
    if (isNew) {
      const saved = await form.submit((v) => codeApi.createGroup({ groupCd: v.groupCd, groupNm: v.groupNm, useYn: 'Y' }))
      if (!saved) return
      notice.ok('코드 그룹을 등록했습니다.')
      navigate(`/cm/codes/${encodeURIComponent(saved.groupCd)}`, { replace: true, state: location.state })
      return
    }
    // PUT은 편집 가능한 필드를 전부 보낸다(useYn 포함).
    const saved = await form.submit((v) => codeApi.updateGroup(groupCd, { groupNm: v.groupNm, useYn: group.useYn }))
    if (!saved) return
    setGroup(saved)
    notice.ok('저장했습니다.')
  }

  /** 삭제 대신 사용 중지·복구(PUT useYn). */
  const toggleUse = async () => {
    const stop = group.useYn === 'Y'
    if (stop && !window.confirm('사용 중지하면 이 그룹의 코드가 선택 상자에 나오지 않습니다. 중지할까요?')) return
    const saved = await form.submit((v) =>
      codeApi.updateGroup(groupCd, { groupNm: v.groupNm, useYn: stop ? 'N' : 'Y' }),
    )
    if (!saved) return
    setGroup(saved)
    invalidateCodeOptions(groupCd)
    notice.ok(stop ? '사용 중지했습니다.' : '다시 사용합니다.')
  }

  const loading = !isNew && !group

  return (
    <PageSlot
      crumb="시스템관리 › 공통코드관리"
      title={isNew ? '코드 그룹 등록' : group ? `${group.groupNm} (${group.groupCd})` : '코드 그룹'}
      description={isNew ? '그룹 코드는 등록 후 바꿀 수 없습니다.' : group ? auditLine(group) : null}
      actions={
        <>
          <button type="button" className="ui-btn" onClick={goList}>
            목록
          </button>
          {!isNew && group && canUpdate ? (
            <button
              type="button"
              className={`ui-btn${group.useYn === 'Y' ? ' danger' : ''}`}
              onClick={toggleUse}
              disabled={form.submitting}
            >
              {group.useYn === 'Y' ? '사용 중지' : '사용 복구'}
            </button>
          ) : null}
          {canSave ? (
            <button type="submit" form="code-group-form" className="ui-btn primary" disabled={form.submitting || loading}>
              {isNew ? '등록' : '저장'}
            </button>
          ) : null}
        </>
      }
    >
      <section className="ui-panel">
        <div className="ui-panel-head">
          <h2>그룹 정보</h2>
          {group ? <YnBadge value={group.useYn} /> : null}
        </div>
        <form id="code-group-form" className="ui-panel-body ui-form" onSubmit={save} noValidate>
          <Field label="그룹 코드" required={isNew} error={form.errors.groupCd} hint={isNew ? '대문자·숫자·밑줄 20자 이내 (예: T_COLOR)' : null}>
            <input className="ui-inp" {...form.field('groupCd')} readOnly={!isNew} maxLength={20} autoFocus={isNew} />
          </Field>
          <Field label="그룹명" required error={form.errors.groupNm}>
            <input className="ui-inp" {...form.field('groupNm')} readOnly={!canSave || loading} maxLength={50} />
          </Field>
        </form>
      </section>

      {isNew ? (
        <p className="ui-meta">그룹을 등록하면 이 화면에서 코드를 추가할 수 있습니다.</p>
      ) : group ? (
        <CodeItemsPanel groupCd={group.groupCd} canCreate={canCreate} canUpdate={canUpdate} />
      ) : null}
    </PageSlot>
  )
}
