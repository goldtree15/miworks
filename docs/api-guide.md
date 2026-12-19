# API·백엔드 공통 규칙 가이드 (화면 개발자·공동작업자·유지보수 담당자용)

버전: **v1.3** · 확정: 2026-12-18 · 내용 추가·변경 시 버전업(v1.1 …)

상태: **확정, 2026-12-18**. 사내 API(`office-app`)의 화면-백엔드 연계 표준과 백엔드 CRUD 구현 규칙이다.
1부는 화면(office-web, Cursor) 쪽이 API를 부를 때, 2부는 백엔드에 새 기능을 만들 때, 3부는 리뷰할 때 본다.
기준 구현은 공통코드 관리 API(`office-app` `kr.co.miws.office.code`, `common` `kr.co.miws.common.code`)다. 새 기능은 복사용 뼈대 `templates/backend-crud/`에서 시작하고, 화면은 공통 클라이언트 `office-web/src/api/client.js`를 쓴다.

DB 이름·타입 규칙은 [`db-naming-guide.md`](db-naming-guide.md), 결정 기록은 [`decisions.md`](decisions.md) D-API-*.

## 목차

1. 핵심 원칙
2. 빠른 참조표 — URL·메서드·상태 코드
3. 빠른 참조표 — JSON 이름과 값
4. 오류 응답과 오류 코드
5. 목록: 페이징·정렬·검색
6. 일시·일자 (KST)
7. 인증·세션 만료·CSRF
8. 권한: 메뉴 CRUD 권한표
9. 공통코드 사용법 (선택 상자)
10. 화면 처리 흐름 예 (공통코드 관리)
11. 백엔드 계층 규칙
12. 백엔드: 검증·예외·감사 로그
13. 백엔드: 새 기능 만들기 순서
14. 헷갈리기 쉬운 것 Q&A
15. 좋은 예 / 나쁜 예
16. PR 리뷰 점검표
17. 결정 이력 요약

---

## 1. 핵심 원칙

1. **예외 없음.** 모든 API가 같은 URL·JSON·오류·목록 형식을 쓴다. 규칙으로 표현하기 어려우면 예외를 만들지 말고 규칙을 고친다.
2. **이름은 DB에서 기계적으로.** JSON 필드 이름은 DB 컬럼 이름의 camelCase(`use_yn` → `useYn`), 값도 DB 값 그대로(`"Y"`/`"N"`, 코드 값). 변환 규칙을 따로 두지 않는다.
3. **권한은 서버가 최종 검사.** 화면은 `/api/auth/menus` 값으로 메뉴·버튼을 숨기기만 한다. 숨겨도 서버가 막고, 숨기지 않아도 서버가 막는다.
4. **화면 분기는 `code`로.** HTTP 상태나 `message` 문구로 분기하지 않는다. `message`는 그대로 보여 줘도 되는 한국어 문장이다.
5. **물리 삭제 없음.** 삭제는 `useYn = "N"`(사용 중지)로의 수정이다(이력 데이터 보존).
6. **시간은 KST.** 일시는 항상 `+09:00`을 붙여 주고받는다.

---

## 2. 빠른 참조표 — URL·메서드·상태 코드

### URL

```text
/api/{자원}                      목록·등록
/api/{자원}/{업무키}             단건 조회·수정
/api/{자원}/{업무키}/{하위자원}   마스터에 딸린 상세(_d) 목록·등록
```

| 항목 | 규칙 | 예 |
|------|------|----|
| 자원 이름 | DB 단어 사전의 단어를 **복수형 kebab-case**로 | `code-groups`, `codes`, `quotes`, `quote-lines` |
| 식별자 | 업무 키(`_cd`, `_no`, `login_id`)를 경로에 쓴다. 업무 키가 없는 테이블만 `seq` | `/api/code-groups/YN_CD` |
| 예약 접두 | `/api/auth/*`(인증·내 정보·내 메뉴), `/api/health`, `/api/public/*`(homepage-app 공개 API) | |
| 쿼리 파라미터 | 검색 조건·페이징만. camelCase | `?keyword=&useYn=Y&page=1&size=20&sort=groupCd,asc` |

### 메서드

| 메서드 | 쓰는 때 | 성공 상태 | 본문 |
|--------|---------|-----------|------|
| `GET` | 목록·단건 조회 | 200 | 목록 `PageResponse`/`ListResponse`, 단건 객체 |
| `POST` | 등록 | **201** | 등록된 객체(서버가 채운 `regId`·`regDt` 포함) |
| `PUT` | 수정(편집 가능한 필드 **전부**를 보낸다. `useYn` 포함) | 200 | 수정된 객체 |
| `DELETE` | 쓰지 않는다(물리 삭제 없음) | — | — |
| `PATCH` | 쓰지 않는다 | — | — |

업무 키(`groupCd`, `codeCd` 등)는 등록 때만 본문에 넣고, 수정 본문에는 넣지 않는다(경로로 식별, 바꿀 수 없음).
상태 전이(견적 담당완료·검수완료, 결재 승인 등)처럼 필드 수정이 아닌 행위는 `POST /api/{자원}/{키}/{행위}`로 한다. 행위는 동사로 시작하는 kebab-case(예 `/api/quotes/{quoteNo}/complete-charge`, `/inspect`, `/request-supplement`). 본문은 사유 등 행위에 필요한 값만 받고, 성공하면 200과 바뀐 객체를 준다. 지금 상태에서 할 수 없으면 409 `INVALID_STATE`.

### HTTP 상태

| 상태 | 의미 | 대표 `code` |
|------|------|-------------|
| 200 / 201 | 성공 | — |
| 400 | 요청 형식·입력 오류 | `INVALID_REQUEST`, `VALIDATION_FAILED` |
| 401 | 로그인 안 됨·세션 만료 | `UNAUTHENTICATED` |
| 403 | 권한 없음·CSRF·비밀번호 변경 필요 | `ACCESS_DENIED`, `CSRF_INVALID`, `PASSWORD_CHANGE_REQUIRED` |
| 404 | 대상 없음 | `NOT_FOUND` |
| 409 | 업무 키 중복·지금 상태에서 할 수 없는 요청 | `DUPLICATE_KEY`, `INVALID_STATE` |
| 413 | 업로드 요청 크기 초과 | `PAYLOAD_TOO_LARGE` |
| 500 | 서버 오류 | `INTERNAL_ERROR` |

---

## 3. 빠른 참조표 — JSON 이름과 값

| DB | JSON | 값 | 예 |
|----|------|----|----|
| 컬럼 `group_cd` | `groupCd` | 그대로 | `"YN_CD"` |
| `_yn` 컬럼 | `…Yn` | **`"Y"` / `"N"` 문자열**(boolean 아님) | `"useYn": "Y"` |
| `_dt`(TIMESTAMP) | `…Dt` | `yyyy-MM-ddTHH:mm:ss+09:00` | `"regDt": "2026-12-18T14:02:58+09:00"` |
| `_date`(DATE) | `…Date` | `yyyy-MM-dd` | `"startDate": "2026-12-18"` |
| `_amt`·`_qty`·`_rt` | `…Amt` 등 | JSON 숫자 | `"supplyAmt": 1500000` |
| `_cd`·`_tp`·`_sts` | 그대로 | 공통코드 값 | `"quoteSts": "REQ"` |
| `seq` | 내보내지 않음 | — | 업무 키가 없는 테이블만 예외 없이 `seq` 노출 |
| 같은 컬럼 값의 목록 | 원소 컬럼 camelCase **복수형**(끝에 `s`) | 배열 | `role_cd` 목록 → `"roleCds": ["ADMIN"]`, `origin_quote_no` 목록 → `"originQuoteNos"` |
| 비밀번호·해시 | 내보내지 않음 | — | |

- DB 컬럼이 아닌 계산 값도 같은 접미 규칙을 따른다. 여부면 `…Yn`(예 로그인 응답 `pwExpiredYn`).
- 없는 값은 `null`로 준다(필드를 빼지 않는다). 목록은 빈 배열 `[]`.
- 최상위 응답은 항상 **객체**다. 배열을 최상위로 주지 않는다(`{ "items": [...] }`).

---

## 4. 오류 응답과 오류 코드

모든 오류(보안 필터 단계 포함, homepage-app 포함)는 같은 형식이다. 세 필드는 항상 있다.

```json
{
  "code": "VALIDATION_FAILED",
  "message": "입력 값을 확인해 주세요.",
  "fieldErrors": [
    { "field": "groupCd", "code": "INVALID_FORMAT", "message": "대문자·숫자·밑줄 20자 이내여야 합니다." },
    { "field": "groupNm", "code": "REQUIRED", "message": "필수 입력 항목입니다." }
  ]
}
```

- `fieldErrors`는 필드 오류가 없으면 `[]`. `field`는 요청 JSON 필드 이름(검색 조건이면 쿼리 파라미터 이름).
- 다른 필드를 덧붙이지 않는다(예전 로그인 `remainingAttempts`는 `message`에 넣었다).
- 화면은 `fieldErrors`를 해당 입력칸 아래에 표시하고, 나머지는 `message`를 알림으로 보여 준다.

### 오류 코드 표 (`code`)

정본은 `common` `kr.co.miws.common.api.ErrorCode`. 코드를 추가하면 이 표도 같이 고친다.

| code | HTTP | 화면 처리 |
|------|------|-----------|
| `INVALID_REQUEST` | 400 | 개발 오류(JSON 깨짐, 타입 불일치). `message` 알림 |
| `VALIDATION_FAILED` | 400 | `fieldErrors`를 입력칸에 표시 |
| `PASSWORD_POLICY` / `PASSWORD_REUSED` / `CURRENT_PASSWORD_MISMATCH` | 400 | 비밀번호 변경 화면에 `message` |
| `UNAUTHENTICATED` | 401 | 로그인 화면으로(7장) |
| `INVALID_CREDENTIALS` | 401 | 로그인 화면에 `message`(남은 시도 횟수 포함 가능) |
| `ACCESS_DENIED` | 403 | "권한이 없습니다" 알림. 메뉴를 다시 불러온다 |
| `CSRF_INVALID` | 403 | 토큰 재발급 후 1회 재시도(7장) |
| `ACCOUNT_DISABLED` | 403 | 로그인 화면에 `message` |
| `PASSWORD_CHANGE_REQUIRED` | 403 | 비밀번호 변경 화면으로 |
| `NOT_FOUND` | 404 | "대상을 찾을 수 없습니다" 후 목록으로 |
| `METHOD_NOT_ALLOWED` | 405 | 개발 오류 |
| `DUPLICATE_KEY` | 409 | `fieldErrors`(code `DUPLICATE`)를 입력칸에 표시 |
| `INVALID_STATE` | 409 | 다른 사람이 먼저 상태를 바꾼 경우가 많다. `message` 알림 후 대상을 다시 조회 |
| `PAYLOAD_TOO_LARGE` | 413 | (homepage 문의 첨부) 요청 전체가 서버 상한을 넘음. 첨부 크기 안내 |
| `ACCOUNT_LOCKED` | 423 | 로그인 화면에 `message` |
| `RATE_LIMITED` | 429 | (homepage 문의) 잠시 후 재시도 안내 |
| `INTERNAL_ERROR` | 500 | 일반 오류 알림 |

### 필드 오류 코드 (`fieldErrors[].code`)

| code | 뜻 |
|------|----|
| `REQUIRED` | 필수 값 없음 |
| `TOO_LONG` | 최대 길이 초과 |
| `INVALID_FORMAT` | 형식 불일치(패턴, 정렬 값 등) |
| `INVALID_CODE` | 허용 코드가 아님(`Y`/`N` 아닌 여부 값, 없는 공통코드) |
| `OUT_OF_RANGE` | 숫자 범위 밖(`page`, `size`, `sortOrd` 등) |
| `DUPLICATE` | 같은 업무 키가 이미 있음 |
| `CONSENT_REQUIRED` | 동의 필요(homepage 문의) |
| `TOO_MANY_FILES` | 첨부 개수 초과(homepage 문의, 필드 `files`) |
| `FILE_TOO_LARGE` | 첨부 크기 합계 초과 또는 빈 파일(homepage 문의, 필드 `files`) |
| `FILE_TYPE_NOT_ALLOWED` | 허용하지 않는 첨부 형식: 확장자 또는 내용(homepage 문의, 필드 `files`) |

---

## 5. 목록: 페이징·정렬·검색

### 요청

| 파라미터 | 기본 | 규칙 |
|----------|------|------|
| `page` | 1 | **1부터**. 1 미만이면 400 `OUT_OF_RANGE` |
| `size` | 20 | 1~100. 벗어나면 400 `OUT_OF_RANGE` |
| `sort` | 기능별 기본 정렬 | `필드,asc` 또는 `필드,desc` **한 개**. 필드는 응답 JSON 필드 이름. 기능마다 허용 목록이 있고, 밖이면 400(`field: "sort"`) |
| 검색 조건 | 없음 = 전체 | `keyword`(부분 일치, 대소문자 무시, `%`·`_`도 글자로 찾음), `useYn` 등 |

같은 값끼리의 순서는 서버가 기본 정렬을 뒤에 붙여 항상 일정하게 한다.

### 응답

독립 목록(마스터 `_m` 등) — `PageResponse`:

```json
{ "items": [ { "groupCd": "YN_CD", "groupNm": "여부", "useYn": "Y", "...": "..." } ],
  "page": 1, "size": 20, "totalCount": 7, "totalPages": 1 }
```

마스터에 딸린 상세(`_d`) 목록, 선택 상자용 목록 — `ListResponse`(전체, 페이징 없음):

```json
{ "items": [ { "codeCd": "Y", "codeNm": "예" }, { "codeCd": "N", "codeNm": "아니오" } ] }
```

화면은 두 경우 모두 `items`를 읽는다.

---

## 6. 일시·일자 (KST)

- 응답 일시: `2026-12-18T14:02:58+09:00`(초 단위, 오프셋 항상 `+09:00`). 화면은 그대로 표시하거나 `new Date()`로 읽는다.
- 요청 일시: **오프셋을 포함한 ISO 8601**만 받는다(`…+09:00` 권장). 오프셋이 없으면 400. 서버가 KST로 바꿔 저장한다.
- 일자: `2026-12-18`. 시간대 개념 없음(KST 날짜).
- 서버 내부: 엔티티는 `LocalDateTime`(KST 벽시계 시각), 현재 시각은 `LocalDateTime.now(ZoneId.of("Asia/Seoul"))`, DB는 `TIMESTAMP`. JVM 기본 timezone은 앱 시작 때 `Asia/Seoul`로 고정된다(`KstTimeZoneEnvironmentPostProcessor`).

---

## 7. 인증·세션 만료·CSRF

상세 계약: [`api/office-auth.openapi.yaml`](api/office-auth.openapi.yaml).

| 상황 | 서버 | 화면 |
|------|------|------|
| 앱 진입 | — | `GET /api/auth/me`. 200이면 로그인 상태, 401이면 로그인 화면 |
| 로그인 | `POST /api/auth/login`(CSRF 불필요). 세션 쿠키 + 새 `XSRF-TOKEN` 쿠키 | 응답 `pwInitYn = "Y"` → 비밀번호 변경 화면, `pwExpiredYn = "Y"` → 변경/유지 알람 |
| 호출 방식 | 서버 세션(`JSESSIONID`, HttpOnly) | `fetch(url, { credentials: 'same-origin' })`. 토큰을 저장하지 않는다 |
| 상태 변경(POST·PUT) | `X-XSRF-TOKEN` 헤더 = `XSRF-TOKEN` 쿠키 값 | 공통 fetch 래퍼에서 자동으로 붙인다 |
| CSRF 쿠키 없음 | `GET /api/auth/csrf`가 쿠키를 준다 | 앱 시작 때 1회 호출 |
| `403 CSRF_INVALID` | — | `GET /api/auth/csrf` 후 같은 요청 **1회** 재시도. 또 실패하면 새로고침 안내 |
| 세션 만료(유휴 30분) | 다음 요청이 `401 UNAUTHENTICATED` | 로그인 화면으로 보내고 현재 경로를 기억해 로그인 후 되돌린다. 작성 중인 입력은 잃을 수 있음을 감안 |
| 로그아웃 | `POST /api/auth/logout`(CSRF 필요) | 메모리의 사용자·메뉴 상태를 지우고 로그인 화면 |
| 비밀번호 변경 전 | 인증 API 외 `/api/**`가 `403 PASSWORD_CHANGE_REQUIRED` | 비밀번호 변경 화면으로 |

공통 클라이언트 `office-web/src/api/client.js`가 위 처리를 한 곳에서 한다: `credentials`, `X-XSRF-TOKEN`(쿠키 없으면 먼저 발급), `Content-Type`, `CSRF_INVALID` → 재발급 후 1회 재시도, 401 → `onUnauthenticated`, `PASSWORD_CHANGE_REQUIRED` → `onPasswordChangeRequired`(앱 시작 때 `setApiHandlers`로 등록), 그 밖의 실패는 `ApiError{status, code, message, fieldErrors}` throw. 화면은 `fetch`를 직접 부르지 않고 기능별 API 모듈(`api/session.js`, `api/codes.js`를 본뜸)을 쓴다. `fieldErrorMap(error)`로 입력칸 오류를 만든다.

연계 확인: 개발 모드(`npm run dev`)에서 `/dev/api-check` 페이지로 로그인 → 비밀번호 변경 → 내 메뉴 → 코드 그룹 목록·등록 → 오류 표시를 직접 확인할 수 있다. 운영 빌드에는 들어가지 않는다.

---

## 8. 권한: 메뉴 CRUD 권한표

### 규칙(서버)

- 업무 API는 메서드마다 **메뉴 코드 + 행위**를 선언한다: `@MenuAuth(menu = Menus.CM_CODE, action = MenuAction.READ)`.
- 서버는 **매 요청** 다음을 모두 만족해야 허용한다(세션에 캐시하지 않아 권한 변경이 바로 반영된다).
  1. 사용자가 사용 중(`use_yn='Y'`, `lock_yn='N'`)
  2. 사용 중인 역할(`tb_cm_user_role_s` ∩ `tb_cm_role_m`) 중 하나라도 그 메뉴·행위가 `Y`(`tb_cm_role_menu_s`의 `read_yn`·`create_yn`·`update_yn`·`delete_yn`)
  3. 메뉴의 시스템(`tb_cm_menu_m.sys_cd`)에 대한 모듈 권한이 오늘 유효(`tb_cm_user_module_s`, 회수·기간 확인)
- 메뉴와 상관없는 API(내 정보, 내 메뉴, 선택 상자용 코드)는 `@LoginOnly`, 로그인 전 API는 `@PublicApi`.
- 모든 `/api` 메서드는 셋 중 **정확히 하나**를 가진다. 선언이 없으면 403으로 막히고, `ApiPermissionDeclarationTest`가 빌드에서 잡는다.
- 행위 대응: 목록·단건 조회 = `READ`, 등록 = `CREATE`, 수정(사용 중지·복구 포함) = `UPDATE`. `DELETE`는 물리 삭제 API가 없어 현재 쓰지 않는다.
- 데이터 범위(본인·부서만 보기 등)는 이 규칙 밖이다(미확정, 부서·권한 범위 작업에서 정한다).

### 화면

`GET /api/auth/menus`(로그인 필요) — 조회 권한이 있는 메뉴와 행위별 권한:

```json
{ "items": [
  { "menuCd": "CM_HOME", "menuNm": "시스템관리홈", "upperMenuCd": null, "sysCd": "CM", "menuUri": "/cm",
    "sortOrd": 10, "readYn": "Y", "createYn": "Y", "updateYn": "Y", "deleteYn": "Y" },
  { "menuCd": "CM_CODE", "menuNm": "공통코드관리", "upperMenuCd": "CM_HOME", "sysCd": "CM", "menuUri": "/cm/codes",
    "sortOrd": 10, "readYn": "Y", "createYn": "Y", "updateYn": "Y", "deleteYn": "N" } ] }
```

- 메뉴 트리는 `upperMenuCd`로 만든다(정렬은 응답 순서: `sysCd` → `sortOrd`). 상위 메뉴도 조회 권한이 있어야 내려온다.
- 버튼: `createYn = "Y"`일 때만 [등록], `updateYn = "Y"`일 때만 [저장]·[사용 중지].
- 라우트 가드: 현재 경로가 `menuUri` 목록에 없으면 "권한 없음" 화면. 서버 403(`ACCESS_DENIED`)을 받으면 메뉴를 다시 불러온다.
- 메뉴 코드 형식: `{SYS_CD}_{기능}`(20자 이내 대문자). 새 메뉴는 `data/` 마이그레이션으로 추가하고 `Menus` 상수에도 넣는다.

---

## 9. 공통코드 사용법 (선택 상자)

- `GET /api/codes/{groupCd}` (로그인한 누구나) → 사용 중인 코드만, 정렬 순서대로 `{ items: [{ codeCd, codeNm }] }`. 그룹이 없거나 중지면 404.
- 화면은 선택 상자·표시 라벨을 이 API로 만든다. 코드 값을 화면 코드에 하드코딩하지 않는다(상태 흐름 분기에 쓰는 값은 예외가 아니라 계약 문서에 명시된 값으로 비교).
- 여부 표시도 `YN_CD`(`Y` 예 / `N` 아니오)를 쓴다.
- 현재 시드 그룹: `YN_CD`, `SYS_CD`(CM/GW/ERP/HP), `NUMBERING_TP`(INQ), `LANG_TP`, `INQ_STS`, `INQ_TP`, 견적 슬라이스 `QUOTE_STS`·`QUOTE_TP`·`SUPPL_TP`·`LINE_TP`·`PROJECT_CLS1_TP`·`PROJECT_CLS2_TP`·`CUSTOMER_TP`(data/V5). 보류: `MENU_TP`, `AUDIT_TP`.
- 관리 API(`/api/code-groups/**`)는 메뉴 `CM_CODE` 권한이 필요하다(시드: `ADMIN` 역할 조회·등록·수정).

---

## 10. 화면 처리 흐름 예 (공통코드 관리)

계약: [`api/office-code.openapi.yaml`](api/office-code.openapi.yaml).

| 화면 동작 | API | 메모 |
|-----------|-----|------|
| 그룹 목록(검색·페이지) | `GET /api/code-groups?keyword=&useYn=&page=1&size=20&sort=groupCd,asc` | `PageResponse` |
| 그룹 선택 → 상세 목록 | `GET /api/code-groups/{groupCd}/codes?useYn=` | `ListResponse`, 정렬 순서 → 코드 |
| 그룹 등록 | `POST /api/code-groups` `{ groupCd, groupNm, useYn }` | 201. 409면 `groupCd` 칸에 중복 표시 |
| 그룹 수정·사용 중지 | `PUT /api/code-groups/{groupCd}` `{ groupNm, useYn }` | 200 |
| 코드 등록 | `POST /api/code-groups/{groupCd}/codes` `{ codeCd, codeNm, codeDesc, sortOrd, useYn }` | 201 |
| 코드 수정·사용 중지 | `PUT /api/code-groups/{groupCd}/codes/{codeCd}` `{ codeNm, codeDesc, sortOrd, useYn }` | 200 |
| 단건 다시 읽기 | `GET /api/code-groups/{groupCd}`, `GET /api/code-groups/{groupCd}/codes/{codeCd}` | 404면 목록으로 |

저장 후에는 응답 객체로 화면을 갱신한다(다시 조회하지 않아도 된다). 동시 수정 충돌 검사(낙관적 잠금)는 하지 않는다(미확정, 20명 규모).

---

## 11. 백엔드 계층 규칙

| 계층 | 위치 | 하는 일 | 하지 않는 일 |
|------|------|---------|--------------|
| 엔티티 | 테이블 접두 모듈: `cm` → `common`, `gw` → `groupware`, `erp` → `erp` (`kr.co.miws.{모듈}.{기능}`) | 컬럼 매핑, 값 변경 메서드(바뀐 컬럼 이름 반환) | setter 공개, 화면 형식 |
| 리포지토리 | 엔티티와 같은 패키지 | Spring Data JPA. 검색은 `Specification`, 집계·권한처럼 여러 테이블 SQL은 `JdbcTemplate` | 업무 규칙 |
| 서비스 | 엔티티와 같은 패키지 | 업무 규칙, 존재·중복 검사, 트랜잭션, 감사 로그 | HTTP·DTO·세션 접근 |
| 컨트롤러 | `office-app` `kr.co.miws.office.{기능}` | URL, 권한 선언, `@Valid` 검증, DTO 변환 | 업무 규칙, 리포지토리 직접 호출 |
| 요청·응답 DTO | 컨트롤러와 같은 패키지(`{기능}Dtos` 한 파일, record) | JSON 모양, Bean Validation | 엔티티 노출 |

- 엔티티는 `BaseEntity`를 상속한다(`seq`, `useYn`, `regId`, `regDt`, `updId`, `updDt`). 등록자·수정자·일시는 JPA Auditing이 현재 로그인 사용자·KST로 채운다. 이력(`_h`) 테이블은 상속하지 않는다.
- 업무 키는 `updatable = false`. 수정 메서드는 바뀐 컬럼 이름 목록을 돌려주고, 서비스는 그 목록으로 감사 로그를 남긴다.
- 서비스 클래스는 `@Transactional(readOnly = true)`, 변경 메서드에만 `@Transactional`.
- 조회 결과 정렬은 항상 명시한다(기본 정렬 상수).
- 지금 이 규칙과 다른 기존 코드(이관 대상): `office-app` `auth.CmUser`(→ `common`), `homepage-app` `HpInquiry`(D-INQ-10). 새 코드는 규칙대로 만든다.

---

## 12. 백엔드: 검증·예외·감사 로그

### 검증

- 형식 검증은 요청 DTO의 Bean Validation, 업무 검증(존재·중복·상태)은 서비스.
- 제약 → 필드 오류 코드: `@NotNull`·`@NotBlank` → `REQUIRED`, `@Size` → `TOO_LONG`, `@Pattern` → `INVALID_FORMAT`, `@Min`·`@Max`·`@PositiveOrZero` → `OUT_OF_RANGE`, `@YnCode` → `INVALID_CODE`. 이 표에 없는 제약을 쓰려면 표에 먼저 추가한다(`GlobalExceptionHandler.fieldCode`).
- 여부 필드는 `@YnCode`(필수면 `@NotNull` 추가). 코드 값 형식은 `^[A-Z0-9][A-Z0-9_]{0,19}$`.
- 길이 제한은 DB 컬럼 길이와 같게 둔다.
- 필드 오류 문구는 제약에 `message`를 직접 쓰면 그 문구, 아니면 코드별 한국어 기본 문구(요청 언어와 무관)다.

### 예외

- 서비스·컨트롤러는 **`ApiException` 하나만** 던진다: `new ApiException(ErrorCode.X, "메시지")`, `ApiException.notFound("코드 그룹")`, `ApiException.field("sort", FieldErrorCode.INVALID_FORMAT, "…")`.
- 기능별 예외 클래스·`@RestControllerAdvice`를 만들지 않는다. 응답은 `GlobalExceptionHandler`가 만든다.
- 메시지에 개인정보·비밀번호·SQL·스택을 넣지 않는다. 예상 못한 오류는 500 `INTERNAL_ERROR`로 숨기고 서버 로그에만 남긴다.
- UNIQUE 경합(사전 검사 통과 후 동시 등록)은 핸들러가 409 `DUPLICATE_KEY`로 바꾼다.

### 감사 로그 (`tb_cm_audit_h`)

- 모든 **등록·수정**은 업무 저장과 같은 트랜잭션에서 남긴다: `audit.logChange(AuditLogger.CREATE | UPDATE, 대상유형, 대상키, 바뀐컬럼)`.
- 대상 유형 `target_tp` = 테이블 이름에서 `tb_`를 뺀 대문자(`CM_CODE_M`, `CM_USER_M`). 엔티티에 `TARGET_TP` 상수로 둔다.
- 대상 키 `target_key` = 업무 키(복합이면 `:` 연결, 예 `T_SIZE:L`). 메뉴 코드 `menu_cd`는 요청의 `@MenuAuth`에서 자동으로 들어간다.
- `changed_cols`에는 바뀐 **컬럼 이름만**(값 금지). 바뀐 것이 없으면 기록하지 않는다.
- 조회는 기록하지 않는다. 단 개인정보 열람(`VIEW_PI`·`UNMASK`)은 해당 슬라이스에서 정한다.

### 테스트

- API 테스트는 `ApiTestSupport`를 상속한다(Testcontainers PostgreSQL, 실제 Flyway table → data, MockMvc).
- 기능마다 최소: 성공(201/200 + 응답 필드 + 감사 로그), 검증 400(`fieldErrors` code), 중복 409, 없음 404, 권한 없는 사용자 403, 세션 없음 401, CSRF 없음 403.

---

## 13. 백엔드: 새 기능 만들기 순서

1. 테이블: `table/` 마이그레이션(db-naming-guide 점검표).
2. 메뉴·권한 시드: `data/` 마이그레이션에 `tb_cm_menu_m`, `tb_cm_role_menu_s` 행 추가 + `Menus` 상수.
3. 코드 그룹이 필요하면 `data/` 마이그레이션(그룹명 규칙 db-naming-guide §7).
4. 계약: `docs/api/{앱}-{기능}.openapi.yaml`(이 가이드의 형식·오류 코드 표를 따른다). 화면 담당과 맞춘다.
5. 엔티티·리포지토리·서비스·컨트롤러·DTO·테스트: 복사용 뼈대 [`templates/backend-crud/`](../templates/backend-crud/README.md)를 복사해 자리표시를 바꾼다(같은 패턴의 실제 구현: 공통코드).
6. 테스트(12장 최소 목록), `./gradlew build`.
7. `decisions.md`에 새로 정한 것, `handoff.md`에 인수인계.

---

## 14. 헷갈리기 쉬운 것 Q&A

**Q. 삭제 버튼은 어떤 API를 부르나?**
`PUT`으로 `useYn: "N"`을 보낸다(수정 권한). 복구도 `useYn: "Y"`로 같은 `PUT`이다. `DELETE` 메서드는 없다.

**Q. 여부 값을 화면에서 boolean으로 바꿔 써도 되나?**
화면 내부 상태는 자유지만, API로 보낼 때와 받을 때는 `"Y"`/`"N"`이다. 변환은 화면의 한 곳(폼 컴포넌트)에서만 한다.

**Q. 403이 `ACCESS_DENIED`인지 `CSRF_INVALID`인지 어떻게 아나?**
`code`로 구분한다. HTTP 상태만 보고 분기하지 않는다.

**Q. 목록이 작아도 페이징 응답을 써야 하나?**
독립 목록(마스터)은 항상 `PageResponse`. 마스터에 딸린 상세 목록과 선택 상자용 목록만 `ListResponse`. 크기가 아니라 성격으로 정한다.

**Q. 정렬을 여러 필드로 하고 싶다.**
요청은 한 필드만 받는다. 같은 값끼리는 서버가 기능의 기본 정렬을 뒤에 붙인다.

**Q. 메뉴에 권한을 줬는데 403이 난다.**
세 가지를 본다: 역할-메뉴 행위 값(`read_yn` 등), 사용자의 그 메뉴 `sys_cd` 모듈 권한(회수·기간), 상위 메뉴가 아니라 그 메뉴 코드에 권한을 줬는지.

**Q. 로그인만 하면 되는 API에 `@MenuAuth` 없이 그냥 두면?**
선언 없는 API는 403으로 막히고 빌드 테스트가 실패한다. `@LoginOnly`를 명시한다.

**Q. 서비스에서 현재 사용자 ID가 필요하다.**
등록자·수정자는 Auditing이 채우고, 감사 로그는 `AuditLogger`가 현재 요청에서 읽는다. 업무 규칙에 사용자가 필요하면 컨트롤러가 `@AuthenticationPrincipal LoginUser`의 `loginId`를 파라미터로 넘긴다.

**Q. 일시를 요청에 `2026-12-18T10:00:00`(오프셋 없이)로 보내면?**
400이다. `+09:00`을 붙인다.

---

## 15. 좋은 예 / 나쁜 예

나쁜 예:

```http
DELETE /api/deleteCodeGroup?id=12            ← 동사 URL, seq 노출, 물리 삭제
200 OK
[ { "seq": 12, "use": true, "regDate": "2026-12-18 14:02" } ]   ← 최상위 배열, boolean, 오프셋 없는 일시
400 Bad Request
{ "error": "groupNm is required" }           ← 형식이 다른 오류, code 없음
```

좋은 예:

```http
PUT /api/code-groups/T_COLOR
X-XSRF-TOKEN: …
{ "groupNm": "색상", "useYn": "N" }

200 OK
{ "groupCd": "T_COLOR", "groupNm": "색상", "useYn": "N",
  "regId": "admin", "regDt": "2026-12-18T14:02:58+09:00",
  "updId": "admin", "updDt": "2026-12-18T14:05:10+09:00" }

400 Bad Request
{ "code": "VALIDATION_FAILED", "message": "입력 값을 확인해 주세요.",
  "fieldErrors": [ { "field": "groupNm", "code": "REQUIRED", "message": "필수 입력 항목입니다." } ] }
```

백엔드 나쁜 예 → 좋은 예:

```java
// 나쁜 예: 권한 선언 없음, 컨트롤러에서 리포지토리 직접, 기능별 예외, 엔티티 그대로 반환
@GetMapping("/api/code-groups/{cd}")
public CmCodeGroup get(@PathVariable String cd) {
    return repo.findByGroupCd(cd).orElseThrow(CodeNotFoundException::new);
}

// 좋은 예
@MenuAuth(menu = Menus.CM_CODE, action = MenuAction.READ)
@GetMapping("/api/code-groups/{groupCd}")
public CodeGroupResponse getGroup(@PathVariable String groupCd) {
    return CodeGroupResponse.from(codeService.getGroup(groupCd));   // 서비스가 ApiException.notFound
}
```

---

## 16. PR 리뷰 점검표

API·화면 연계

- [ ] URL이 `/api/{복수 kebab 자원}/{업무키}` 형식이고 동사가 없다
- [ ] 등록 201, 수정 PUT(편집 필드 전부), DELETE·PATCH 없음
- [ ] JSON 이름이 컬럼 camelCase, 여부는 `"Y"`/`"N"`, 일시 `+09:00`, 최상위가 객체
- [ ] 독립 목록은 `PageResponse`(page 1부터), 상세·선택 목록은 `ListResponse`
- [ ] 정렬 허용 목록과 기본 정렬이 있다
- [ ] 오류는 `ApiError` 형식이고 새 `code`는 `ErrorCode`와 4장 표에 추가했다
- [ ] OpenAPI 계약(`docs/api/`)을 같이 고쳤다

백엔드

- [ ] 모든 `/api` 메서드에 `@MenuAuth`·`@LoginOnly`·`@PublicApi` 중 하나
- [ ] 새 메뉴는 `data/` 시드 + `Menus` 상수, 역할-메뉴 권한 시드가 있다
- [ ] 엔티티는 테이블 접두 모듈에, `BaseEntity` 상속, 업무 키 `updatable = false`
- [ ] 서비스만 업무 규칙을 갖고 `ApiException`만 던진다
- [ ] 등록·수정에 감사 로그(`target_tp`·`target_key`·`changed_cols`), 값·개인정보 없음
- [ ] 현재 시각은 KST(`LocalDateTime.now(KST)` 또는 Auditing)
- [ ] 12장 최소 테스트가 있고 `./gradlew build`가 통과한다

---

## 17. 결정 이력 요약

| 일자 | 결정 | 근거 |
|------|------|------|
| 2026-12-18 | 오류 본문 `{code, message, fieldErrors}` 고정, 코드 목록 한 곳(`ErrorCode`) | 화면이 한 가지 방식으로 처리 |
| 2026-12-18 | JSON 여부 값 `"Y"`/`"N"`, 이름 끝 `Yn`(사용자 결정) | DB와 1:1, 변환 규칙 없음 |
| 2026-12-18 | 업무 API 권한은 메뉴 CRUD 권한표 + 모듈 권한으로 매 요청 서버 검사(사용자 결정) | 권한 변경이 코드 수정 없이 즉시 반영, 화면 메뉴와 같은 표 |
| 2026-12-18 | 권한 선언 3종 중 하나 필수, 없으면 403 + 빌드 테스트 | 빠뜨려도 열리지 않게 |
| 2026-12-18 | 목록 page 1부터, size 20/최대 100, 정렬 한 필드 + 기본 정렬 | 화면 번호와 일치, 단순화 |
| 2026-12-18 | 물리 삭제 없음, 사용 중지는 PUT `useYn` | 이력 보존, 메서드 하나 |
| 2026-12-18 | 일시 JSON `+09:00`, JVM 기본 timezone 앱에서 고정 | UTC 서버에서 저장 시각 +9시간 오류 방지 |
| 2026-12-18 | 엔티티·서비스는 테이블 접두 모듈, 컨트롤러·DTO는 앱 | CLAUDE.md 모듈 구성과 일치 |
| 2026-12-18 | 등록·수정 감사 로그, `target_tp` = 테이블명(`tb_` 제외) 대문자 | 이름만 보고 대상 테이블을 앎 |
| 2026-12-19 | 상태 전이는 `POST /api/{자원}/{키}/{행위}`(동사 kebab-case), 상태 충돌은 409 `INVALID_STATE` | 견적 슬라이스 초안(office-quote.openapi.yaml). 결재·문의 상태 흐름도 같은 형식 |
| 2026-12-19 | 배열 필드 이름은 원소 컬럼 camelCase 복수형(`roleCds`·`moduleCds`·`originQuoteNos`) | 이름을 DB에서 기계적으로(1장 2번). D-NAME-13 |

---

## 버전 이력

| 버전 | 일자 | 내용 |
|---|---|---|
| v1.0 | 2026-12-18 | 확정 (GoldTree 2026-12-18 지정). 버전 표기 시작(2026-12-18) |
| v1.1 | 2026-12-19 | 9장 시드 그룹 목록에 견적 슬라이스 그룹 추가. 2장 상태 전이 URL 확정, 4장 오류 코드 `INVALID_STATE` 추가 |
| v1.2 | 2026-12-19 | 4장 오류 코드 `PAYLOAD_TOO_LARGE`(413), 필드 오류 코드 `TOO_MANY_FILES`·`FILE_TOO_LARGE`·`FILE_TYPE_NOT_ALLOWED` 추가(홈페이지 문의 첨부) |
| v1.3 | 2026-12-19 | 3장 배열 필드 이름 규칙 추가(D-NAME-13). 로그인 응답 `roleCds`·`moduleCds` |
