/**
 * 화면에서 API를 부르는 공통 훅. 모든 업무 화면은 이 훅으로 조회·저장·오류 처리를 한다.
 * 규칙: docs/api-guide.md 4장(오류 처리), 5장(목록), docs/react-screen-template.md 7장.
 *
 * - useApiErrorHandler: ApiError를 code로 나눠 처리한다(입력칸 오류 / 권한 없음 / 없음 / 그 밖은 알림)
 * - useApiQuery: 조회(로딩 상태, 늦게 온 이전 응답 무시, 다시 조회)
 * - useApiForm: 입력 값·입력칸 오류·저장 중 상태
 * - useListSearch: 목록 검색 조건을 주소(쿼리)에 둔다. 상세에서 뒤로 가면 같은 조건·페이지로 돌아온다
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ApiError, fieldErrorMap } from '../api/client.js'
import { useNotice } from './notice.jsx'
import { useSession } from './session.jsx'

/** 401·비밀번호 변경 필요는 공통 클라이언트가 화면을 옮기므로 여기서는 조용히 넘긴다. */
const HANDLED_BY_CLIENT = new Set(['UNAUTHENTICATED', 'PASSWORD_CHANGE_REQUIRED'])

export function useApiErrorHandler() {
  const notice = useNotice()
  const { reloadMenus } = useSession()

  return useCallback(
    /**
     * @param {unknown} error
     * @param {{ onFieldErrors?: (map: Record<string,string>) => void, onNotFound?: () => void }} [opts]
     */
    (error, opts = {}) => {
      if (!(error instanceof ApiError)) throw error
      if (HANDLED_BY_CLIENT.has(error.code)) return
      if (opts.onFieldErrors && error.fieldErrors.length > 0) {
        // VALIDATION_FAILED, DUPLICATE_KEY 등: 입력칸 아래에 표시하고 문장도 알린다.
        opts.onFieldErrors(fieldErrorMap(error))
        notice.error(error.message)
        return
      }
      if (error.code === 'ACCESS_DENIED') {
        notice.error('권한이 없습니다.')
        reloadMenus().catch(() => {})
        return
      }
      if (error.code === 'NOT_FOUND' && opts.onNotFound) {
        notice.error(error.message)
        opts.onNotFound()
        return
      }
      notice.error(error.message)
    },
    [notice, reloadMenus],
  )
}

/**
 * 조회. deps가 바뀌면 다시 부른다. 실패는 useApiErrorHandler로 처리한다.
 * @template T
 * @param {() => Promise<T>} load
 * @param {unknown[]} deps
 * @param {{ enabled?: boolean, onNotFound?: () => void }} [opts]
 */
export function useApiQuery(load, deps, opts = {}) {
  const { enabled = true, onNotFound } = opts
  const handleError = useApiErrorHandler()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(enabled)
  const seq = useRef(0)
  const loadRef = useRef(load)
  const notFoundRef = useRef(onNotFound)
  // 최신 함수를 기억한다(아래 조회 effect보다 먼저 실행되도록 앞에 둔다).
  useEffect(() => {
    loadRef.current = load
    notFoundRef.current = onNotFound
  })

  const reload = useCallback(async () => {
    const my = ++seq.current
    setLoading(true)
    try {
      const result = await loadRef.current()
      if (my === seq.current) setData(result)
      return result
    } catch (e) {
      if (my === seq.current) handleError(e, { onNotFound: notFoundRef.current })
      return undefined
    } finally {
      if (my === seq.current) setLoading(false)
    }
  }, [handleError])

  useEffect(() => {
    if (enabled) reload()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, reload, ...deps])

  return { data, setData, loading, reload }
}

/**
 * 입력 폼. field(name)을 입력칸에 펼쳐 쓰고, submit(호출)로 저장한다.
 * 저장 실패의 fieldErrors는 errors[필드]에 들어간다. 성공하면 응답 객체를 돌려준다.
 * @param {Record<string, any>} initial
 */
export function useApiForm(initial) {
  const handleError = useApiErrorHandler()
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  const reset = useCallback((next) => {
    setValues(next)
    setErrors({})
  }, [])

  const setValue = useCallback((name, value) => {
    setValues((v) => ({ ...v, [name]: value }))
    setErrors((e) => (e[name] ? { ...e, [name]: undefined } : e))
  }, [])

  const field = (name) => ({
    name,
    value: values[name] ?? '',
    onChange: (e) => setValue(name, e.target.value),
    'aria-invalid': errors[name] ? true : undefined,
  })

  /** @template T @param {(values: Record<string, any>) => Promise<T>} call @returns {Promise<T|undefined>} */
  const submit = async (call) => {
    setErrors({})
    setSubmitting(true)
    try {
      return await call(values)
    } catch (e) {
      handleError(e, { onFieldErrors: setErrors })
      return undefined
    } finally {
      setSubmitting(false)
    }
  }

  return { values, setValue, reset, errors, field, submit, submitting }
}

/**
 * 목록 검색 조건을 주소 쿼리로 관리한다. 기본값과 같은 값은 주소에 쓰지 않는다.
 * defaults는 모듈 상수로 넘긴다(렌더마다 새 객체 금지). 숫자 기본값의 항목은 숫자로 읽는다.
 * @template {Record<string, string|number>} P
 * @param {P} defaults
 * @returns {[P, (patch: Partial<P>) => void]}
 */
export function useListSearch(defaults) {
  const [sp, setSp] = useSearchParams()

  const params = useMemo(() => {
    const p = { ...defaults }
    Object.keys(defaults).forEach((k) => {
      if (!sp.has(k)) return
      const raw = sp.get(k)
      p[k] = typeof defaults[k] === 'number' ? Number(raw) || defaults[k] : raw
    })
    return p
  }, [sp, defaults])

  const update = useCallback(
    (patch) => {
      const next = { ...params, ...patch }
      const q = new URLSearchParams()
      Object.keys(defaults).forEach((k) => {
        const v = next[k]
        if (v !== null && v !== undefined && v !== '' && v !== defaults[k]) q.set(k, String(v))
      })
      setSp(q)
    },
    [params, defaults, setSp],
  )

  return [params, update]
}
