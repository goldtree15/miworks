/**
 * 공통코드 API(계약: docs/api/office-code.openapi.yaml). 업무 API 모듈은 이 파일을 본떠 만든다.
 * 목록: PageResponse { items, page, size, totalCount, totalPages } / ListResponse { items }
 */
import { http } from './client.js'

const enc = encodeURIComponent

export const codeApi = {
  /** @param {{ keyword?: string, useYn?: 'Y'|'N', page?: number, size?: number, sort?: string }} params */
  searchGroups: (params) => http.get('/api/code-groups', params),
  getGroup: (groupCd) => http.get(`/api/code-groups/${enc(groupCd)}`),
  /** @param {{ groupCd: string, groupNm: string, useYn: 'Y'|'N' }} body */
  createGroup: (body) => http.post('/api/code-groups', body),
  /** 수정·사용 중지·복구. @param {{ groupNm: string, useYn: 'Y'|'N' }} body */
  updateGroup: (groupCd, body) => http.put(`/api/code-groups/${enc(groupCd)}`, body),

  listCodes: (groupCd, params) => http.get(`/api/code-groups/${enc(groupCd)}/codes`, params),
  getCode: (groupCd, codeCd) => http.get(`/api/code-groups/${enc(groupCd)}/codes/${enc(codeCd)}`),
  /** @param {{ codeCd: string, codeNm: string, codeDesc?: string, sortOrd: number, useYn: 'Y'|'N' }} body */
  createCode: (groupCd, body) => http.post(`/api/code-groups/${enc(groupCd)}/codes`, body),
  updateCode: (groupCd, codeCd, body) =>
    http.put(`/api/code-groups/${enc(groupCd)}/codes/${enc(codeCd)}`, body),

  /** 선택 상자용(사용 중인 코드만, 로그인한 누구나) { items: [{ codeCd, codeNm }] } */
  options: (groupCd) => http.get(`/api/codes/${enc(groupCd)}`),
}
