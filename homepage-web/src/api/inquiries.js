/** 공개 문의 접수. 계약: docs/api/homepage-inquiry.openapi.yaml */

const INQUIRY_URL = '/api/public/inquiries'

/** 폼 표시 라벨 순서와 같은 INQ_TP 코드. 서버는 공통코드 기준으로 검사한다. */
export const INQUIRY_TYPE_CODES = ['VMD', 'POPUP', 'EXHIB', 'GRAPHIC', 'VIDEO', 'ETC']

export const ATTACHMENT_MAX_COUNT = 3
export const ATTACHMENT_MAX_TOTAL_BYTES = 20 * 1024 * 1024
export const ATTACHMENT_ACCEPT =
  '.pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.hwp,.hwpx'

const ALLOWED_EXTS = new Set([
  'pdf',
  'jpg',
  'jpeg',
  'png',
  'doc',
  'docx',
  'xls',
  'xlsx',
  'ppt',
  'pptx',
  'hwp',
  'hwpx',
])

function emptyToNull(value) {
  if (value == null) return null
  const text = String(value).trim()
  return text === '' ? null : text
}

function extensionOf(name) {
  if (!name) return ''
  const dot = name.lastIndexOf('.')
  if (dot < 0 || dot === name.length - 1) return ''
  return name.slice(dot + 1).toLowerCase()
}

/** 파일 input에서 실제 선택된 파일만 모은다. 파일명·내용은 호출 측에서 로그에 남기지 않는다. */
export function filesFromForm(form) {
  const input = form?.elements?.namedItem('files')
  if (!input || !input.files) return []
  return Array.from(input.files).filter((file) => file && file.name)
}

/**
 * 화면에서 먼저 보는 첨부 제한. 서버가 확장자·내용·합계를 다시 검사한다.
 * 오류에는 파일명을 넣지 않는다.
 */
export function checkAttachments(files) {
  if (files.length > ATTACHMENT_MAX_COUNT) {
    return { field: 'files', code: 'TOO_MANY_FILES' }
  }
  let total = 0
  for (const file of files) {
    if (!file.size) {
      return { field: 'files', code: 'FILE_TOO_LARGE' }
    }
    total += file.size
    if (!ALLOWED_EXTS.has(extensionOf(file.name))) {
      return { field: 'files', code: 'FILE_TYPE_NOT_ALLOWED' }
    }
  }
  if (total > ATTACHMENT_MAX_TOTAL_BYTES) {
    return { field: 'files', code: 'FILE_TOO_LARGE' }
  }
  return null
}

/**
 * 폼 값을 API 요청 본문으로 만든다.
 * 개인정보 필드는 반환값에만 두고, 호출 측에서 로그·URL·저장소에 남기지 않는다.
 */
export function buildInquiryPayload({ form, locale, inquiryTp, consent, budgetPlaceholder }) {
  const data = new FormData(form)
  const budget = emptyToNull(data.get('budget'))
  return {
    langTp: locale === 'en' ? 'EN' : 'KO',
    companyNm: emptyToNull(data.get('company')),
    contactNm: emptyToNull(data.get('name')),
    contactTel: emptyToNull(data.get('phone')),
    email: emptyToNull(data.get('email')),
    regionNm: emptyToNull(data.get('region')),
    inquiryTp,
    budgetDesc: budget && budget !== budgetPlaceholder ? budget : null,
    hopeDesc: emptyToNull(data.get('timeline')),
    inquiryDesc: emptyToNull(data.get('message')),
    consentYn: consent ? 'Y' : 'N',
    website: emptyToNull(data.get('website')) ?? '',
  }
}

async function readJson(response) {
  const text = await response.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

function fieldErrorsOf(data) {
  if (!data || !Array.isArray(data.fieldErrors)) return []
  return data.fieldErrors
    .filter((item) => item && typeof item.field === 'string' && typeof item.code === 'string')
    .map((item) => ({ field: item.field, code: item.code }))
}

function buildRequest(payload, files) {
  if (!files.length) {
    return {
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
    }
  }
  const body = new FormData()
  body.append('inquiry', new Blob([JSON.stringify(payload)], { type: 'application/json' }))
  for (const file of files) {
    body.append('files', file)
  }
  return {
    headers: { Accept: 'application/json' },
    body,
  }
}

/**
 * POST /api/public/inquiries
 * 첨부가 없으면 JSON, 있으면 multipart(inquiry + files).
 * 성공은 201과 inquiryNo가 있을 때만 ok: true.
 * 응답 본문·요청 본문은 호출 측으로 원문 전달하지 않는다.
 */
export async function submitInquiry(payload, files = []) {
  const request = buildRequest(payload, files)
  let response
  try {
    response = await fetch(INQUIRY_URL, {
      method: 'POST',
      headers: request.headers,
      body: request.body,
    })
  } catch {
    return { ok: false, kind: 'unavailable' }
  }

  const data = await readJson(response)

  if (response.status === 201 && data && typeof data.inquiryNo === 'string' && data.inquiryNo) {
    return {
      ok: true,
      inquiryNo: data.inquiryNo,
      receivedAt: typeof data.receivedAt === 'string' ? data.receivedAt : null,
    }
  }

  if (response.status === 400) {
    return {
      ok: false,
      kind: 'validation',
      code: typeof data?.code === 'string' ? data.code : 'INVALID_REQUEST',
      fieldErrors: fieldErrorsOf(data),
    }
  }

  if (response.status === 413) {
    return { ok: false, kind: 'payload_too_large' }
  }

  if (response.status === 429) {
    return { ok: false, kind: 'rate_limited' }
  }

  return { ok: false, kind: 'unavailable' }
}
