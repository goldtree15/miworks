/**
 * 공통코드 선택 상자·표시 라벨(docs/api-guide.md 9장). 코드 값과 이름을 화면에 하드코딩하지 않는다.
 * 같은 그룹은 한 번만 부르고 화면 사이에서 재사용한다(사용 중인 코드만 내려온다).
 */
import { useEffect, useState } from 'react'
import { codeApi } from '../api/codes.js'

const cache = new Map()

function loadOptions(groupCd) {
  if (!cache.has(groupCd)) {
    const p = codeApi.options(groupCd).then((r) => r.items)
    p.catch(() => cache.delete(groupCd))
    cache.set(groupCd, p)
  }
  return cache.get(groupCd)
}

/** 공통코드 관리 화면처럼 코드를 바꾼 뒤 선택 값을 새로 받아야 할 때 부른다. */
export function invalidateCodeOptions(groupCd) {
  if (groupCd) cache.delete(groupCd)
  else cache.clear()
}

/** @returns {{ codeCd: string, codeNm: string }[]} 불러오기 전에는 빈 배열 */
export function useCodeOptions(groupCd) {
  const [items, setItems] = useState([])
  useEffect(() => {
    let alive = true
    loadOptions(groupCd)
      .then((list) => alive && setItems(list))
      .catch(() => alive && setItems([]))
    return () => {
      alive = false
    }
  }, [groupCd])
  return items
}

/**
 * 선택 상자. allLabel을 주면 맨 앞에 "전체"(값 '')를 둔다(검색 조건용).
 * 나머지 속성(name, value, onChange, aria-*)은 select에 그대로 넘긴다.
 */
export default function CodeSelect({ groupCd, allLabel, className = 'ui-inp', ...rest }) {
  const items = useCodeOptions(groupCd)
  return (
    <select className={className} {...rest}>
      {allLabel ? <option value="">{allLabel}</option> : null}
      {items.map((o) => (
        <option key={o.codeCd} value={o.codeCd}>
          {o.codeNm}
        </option>
      ))}
    </select>
  )
}

/** 코드 값 → 이름. 목록에 없으면(중지된 코드 등) 값을 그대로 보여 준다. */
export function CodeLabel({ groupCd, value }) {
  const items = useCodeOptions(groupCd)
  if (value === null || value === undefined || value === '') return null
  return items.find((o) => o.codeCd === value)?.codeNm ?? value
}

/** 여부 값(YN_CD) 배지. useYn 같은 사용 여부 표시에 쓴다. */
export function YnBadge({ value }) {
  return (
    <span className={`ui-badge ${value === 'Y' ? 'on' : 'off'}`}>
      <CodeLabel groupCd="YN_CD" value={value} />
    </span>
  )
}
