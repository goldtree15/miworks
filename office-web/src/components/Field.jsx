/**
 * 폼 입력칸 한 개: 라벨 · 입력 · 오류(서버 fieldErrors) · 도움말.
 * 사용: <Field label="그룹명" required error={form.errors.groupNm}><input className="ui-inp" {...form.field('groupNm')} /></Field>
 */
export default function Field({ label, required, error, hint, wide, children }) {
  return (
    <label className={`ui-field${wide ? ' wide' : ''}${error ? ' has-error' : ''}`}>
      <span>
        {label}
        {required ? <b className="req" aria-hidden="true">*</b> : null}
      </span>
      {children}
      {error ? (
        <em className="ui-field-error" role="alert">
          {error}
        </em>
      ) : hint ? (
        <em className="ui-field-hint">{hint}</em>
      ) : null}
    </label>
  )
}
