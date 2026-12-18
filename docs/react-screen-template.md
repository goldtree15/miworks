# React 화면 템플릿 규칙 (공동작업자·유지보수 담당자용)

버전: **v1.0** · 확정: 2026-12-18 · 내용 추가·변경 시 버전업(v1.1 …)

상태: **확정, 2026-12-18** (Asia/Seoul).  
대상: 사내 `office-web` 화면 템플릿, 공개 `homepage-web`의 홈 전용 공통 요소, 두 앱의 백엔드 연계 경계.  
새 화면을 만들거나 레이아웃을 고칠 때, 그리고 프론트 PR을 리뷰할 때 이 문서를 기준으로 한다.

> **현행 코드 상태**: `office-web`에는 `AuthLayout`·`OfficeShell`·페이지 슬롯 샘플과 로그인 화면이 있다. 로그인 왼쪽은 회사소개 메인 비전과 전체 공지 빈 상태를 보여 준다. `homepage-web`은 시안 A 레이아웃(`SiteLayout`·헤더·푸터)을 유지하고, 헤더·푸터 확인용 `/sample`만 둔다.

관련: OpenAPI `docs/api/office-auth.openapi.yaml`, `docs/api/homepage-inquiry.openapi.yaml`.  
Claude API 호출 표준 가이드는 이 문서 작성 시점의 `develop`에 없다. 가이드가 `develop`에 올라오면 이 문서에 경로를 연결한다.

## 목차

1. 핵심 원칙
2. 범위와 예외
3. 빠른 참조 — 앱별 템플릿
4. 사내 레이아웃 계약 (`office-web`)
5. 사내 토큰·폰트·화면 폭
6. 홈페이지 전용 공통 요소
7. 백엔드 연계
8. 공동작업자가 지킬 것
9. 좋은 예 / 나쁜 예
10. 프론트 PR 리뷰 점검표
11. 결정 이력

---

## 1. 핵심 원칙

1. **사내 화면 템플릿의 기준은 `office-web`이다.** 로그인 전후 레이아웃, 페이지 슬롯, Pretendard, 사내 토큰을 따른다. UI 키트(MUI, Ant Design, Mantine 등)는 쓰지 않는다.
2. **홈페이지 화면 구성은 예외다.** 시안 A와 현재 `SiteLayout`을 유지한다. 홈 헤더·푸터를 사내 템플릿에 맞추지 않는다.
3. **홈페이지 공통 요소는 홈 안에서만 뽑는다.** 헤더·푸터처럼 여러 홈 페이지가 같이 쓰는 조각은 `homepage-web` 전용 공통으로 둔다. 이 조각을 `office-web`과 공유하지 않는다.
4. **두 앱이 같이 맞출 화면 밖 항목은 백엔드 연계다.** 호출 규칙은 Claude API 호출 표준과 기존 OpenAPI를 따른다. 이 문서는 fetch·CSRF·오류 처리 규칙을 새로 만들지 않는다.
5. **토큰 파일은 앱마다 둔다.** 공유 패키지로 합치지 않는다. 값이 이미 같은 토큰 이름만 맞춘다.
6. **권한의 최종 검사는 서버가 한다.** 메뉴를 숨기는 것만으로 접근을 막았다고 보지 않는다.

---

## 2. 범위와 예외

### 2.1 이 문서가 정하는 것

| 구분 | 내용 |
|---|---|
| 사내 템플릿 | `AuthLayout`, `OfficeShell`(상단바 + 좌측 메뉴), 페이지 슬롯, Pretendard, 사내 토큰, 화면 폭 768 / 1280 |
| 홈 전용 공통 | `homepage-web` 안의 헤더·푸터·`SiteLayout` 등. 시안 A 유지 |
| 연계 경계 | 두 앱 모두 Claude API 호출 표준과 해당 OpenAPI를 따른다 |

### 2.2 예외 — 홈페이지 화면

공개 홈페이지(`homepage-web`)는 사내 화면 템플릿의 적용 대상이 아니다.

- 레이아웃은 현재 `SiteLayout`(헤더, 본문 `Outlet`, 푸터)과 시안 A를 유지한다.
- 홈 전용 공통 요소(헤더, 푸터, 페이지 히어로 등)는 `homepage-web` 안에서만 공유한다.
- Work Sans, 홈 브레이크포인트(1100px / 760px), 홈 토큰(`--accent`, `--wrap`, `--gutter`, `--en`, `--paper-2`)은 홈 전용이다.
- 홈 화면을 `OfficeShell`이나 사내 페이지 슬롯에 맞추지 않는다.

홈페이지 CMS·문의함·시스템 관리 화면은 공개 홈이 아니라 사내 `office-web`이다. 이 화면은 `OfficeShell`을 쓴다.

### 2.3 이 문서가 정하지 않는 것

- DB 명명규칙, 백엔드 공통 로직 (Claude 작업)
- API 호출·CSRF·오류 응답의 새 규칙 (Claude API 호출 표준)
- 기본 버튼·입력·표 컴포넌트 구현 (선정 이후 작업)
- 홈페이지 시안 A의 시각 디자인 변경

---

## 3. 빠른 참조 — 앱별 템플릿

| 항목 | `office-web` | `homepage-web` |
|---|---|---|
| 화면 템플릿 | 이 문서의 사내 계약 | 예외. 시안 A · `SiteLayout` |
| 로그인 전 | `AuthLayout` | 해당 없음(공개) |
| 로그인 후 | `OfficeShell` (상단바 + 좌측 메뉴) | 해당 없음 |
| 페이지 뼈대 | 슬롯: 제목 · 설명 · 동작 · 본문 | 홈 페이지 구성(히어로·섹션). 사내 슬롯을 쓰지 않음 |
| 공통 조각 | 사내 셸·슬롯. 홈 헤더·푸터를 가져오지 않음 | 홈 전용 헤더·푸터 등. 사내와 공유하지 않음 |
| 폰트 | Pretendard (`--kr`) | Pretendard + Work Sans (`--kr`, `--en`) |
| 토큰 파일 | `office-web/src/styles/tokens.css` | `homepage-web/src/styles/tokens.css` |
| 화면 폭 | 모바일 768px 미만, PC 최소 1280px | 홈 전용 1100px / 760px |
| API | `office-app` (`/api` → 8080) | `homepage-app` (`/api` → 8081) |
| 연계 규칙 | Claude 표준 + `docs/api/office-auth.openapi.yaml` 등 사내 OpenAPI | Claude 표준 + `docs/api/homepage-inquiry.openapi.yaml` 등 공개 OpenAPI |

값이 이미 같아 이름을 같이 쓰는 토큰: `--ink` `#0a0a0a`, `--ink-2` `#3d3d3d`, `--muted` `#8a8a8a`, `--kr`.  
`--paper`는 두 앱 모두 흰색이다(`#fff` / `#ffffff`). 표기는 각 파일 값을 유지한다.  
`--line` 값은 다르다(사내 `#e4e4e4`, 홈 `#e6e6e6`). 이름을 맞추려고 값을 바꾸지 않는다.

---

## 4. 사내 레이아웃 계약 (`office-web`)

로그인 이후 화면의 기준은 ERP·그룹웨어 시안의 셸이다. 상단바, 좌측 메뉴, 본문. 그룹웨어와 ERP, 홈페이지 CMS 관리 화면이 같은 `OfficeShell`을 쓴다.

```text
office-web
├─ AuthLayout          로그인·비밀번호 변경 등 로그인 전(또는 변경 강제) 화면
└─ OfficeShell         로그인 후
   ├─ 상단바
   ├─ 좌측 메뉴
   └─ 페이지
      ├─ head   제목, 설명, 동작
      └─ body   본문
```

### 4.1 `AuthLayout`

- 로그인, 첫 로그인 비밀번호 변경처럼 업무 메뉴가 필요 없는 화면에 쓴다.
- 현재 로그인 화면의 좌측 브랜드·우측 폼 구성을 기준으로 한다.
- `OfficeShell`의 상단바·좌측 메뉴를 넣지 않는다.

### 4.2 `OfficeShell`

- 상단바 + 좌측 메뉴 + 본문. 시안 치수(참고): 상단바 높이 56px, 좌측 메뉴 너비 220px.
- 그룹웨어 모바일(768px 미만)에서는 시안처럼 햄버거·하단 탭으로 바꾼다. 이 전환은 `OfficeShell` 안의 일이다.
- ERP 화면과 PC 전용 메뉴는 모바일에서 업무 UI 대신 PC 이용 안내를 보여 준다.
- 메뉴 노출은 로그인 사용자 권한을 참고할 수 있다. 최종 허용 여부는 서버가 검사한다.

### 4.3 페이지 슬롯

`OfficeShell` 안의 업무 페이지는 아래 슬롯을 갖는다.

| 슬롯 | 내용 |
|---|---|
| 제목 | 화면 이름. 시안의 `.page-head` `h1`에 해당 |
| 설명 | 기준일·담당 등 보조 문구. 없으면 비운다 |
| 동작 | 등록·저장 등 화면 단위 버튼. 없으면 비운다 |
| 본문 | 목록·폼·상세 |

경로 표시(crumb)는 제목 위에 둘 수 있다. 홈페이지 `PageHero`를 사내 페이지 헤드로 쓰지 않는다.

### 4.4 폴더 이름 (구현 시)

아직 만들지 않은 사내 파일의 자리만 정한다. 이번 확정으로 컴포넌트를 추가하지 않는다.

| 역할 | 위치 |
|---|---|
| 토큰 | `office-web/src/styles/tokens.css` |
| 로그인 전 레이아웃 | `office-web/src/layouts/AuthLayout.jsx` |
| 로그인 후 셸 | `office-web/src/layouts/OfficeShell.jsx` |
| 업무 페이지 | `office-web/src/pages/` |

---

## 5. 사내 토큰·폰트·화면 폭

### 5.1 폰트

- 사내 UI 글꼴은 **Pretendard**다. 토큰 `--kr`.
- `office-web`은 Work Sans를 쓰지 않는다. `--en`을 사내 토큰에 넣지 않는다.

### 5.2 사내 토큰

파일: `office-web/src/styles/tokens.css`. 앱 로컬로 유지한다.

현재 파일에 있는 이름:

| 토큰 | 값 | 용도 |
|---|---|---|
| `--ink` | `#0a0a0a` | 본문·강조 |
| `--ink-2` | `#3d3d3d` | 보조 본문 |
| `--muted` | `#8a8a8a` | 흐린 글 |
| `--line` | `#e4e4e4` | 구분선 |
| `--line-2` | `#d0d0d0` | 입력 테두리 |
| `--bg` | `#f5f5f4` | 페이지 배경 |
| `--paper` | `#fff` | 카드·패널 |
| `--over` | `#c92a2a` | 오류·초과 |
| `--over-bg` | `#fff0f0` | 오류 배경 |
| `--kr` | Pretendard 스택 | 사내 글꼴 |

시안 `internal/erp-mockup-src/assets/app.css`에만 있는 `--soon`·`--ok`·`--mgr` 계열은, 해당 화면을 React로 옮길 때 사내 `tokens.css`에 추가한다. 홈 토큰으로 대체하지 않는다.

본문 크기·배경은 현재 사내 기준을 유지한다. 참고: `office-web/src/index.css` — 13px, 배경 `--bg`.

### 5.3 화면 폭 (사내, 확정 2026-12-12)

| 기준 | 값 |
|---|---|
| 모바일 모드 | 폭 **768px 미만**. 설계 기준 360px |
| PC | 768px 이상. 최소 폭 **1280px**. 더 좁으면 가로 스크롤 |
| ERP | PC 전용. 768px 미만이면 PC 이용 안내 |
| 그룹웨어 | 간단 업무만 모바일. PC 전용 메뉴는 안내 화면 |

홈페이지 브레이크포인트 1100px / 760px를 사내에 가져오지 않는다.

---

## 6. 홈페이지 전용 공통 요소

홈페이지는 사내 템플릿 예외이지만, **홈 페이지끼리** 같이 쓰는 조각은 `homepage-web` 안에서 공통으로 둔다.

현재 코드에 이미 있는 홈 전용 공통:

| 요소 | 파일 | 역할 |
|---|---|---|
| `SiteLayout` | `homepage-web/src/components/SiteLayout.jsx` | 헤더·본문·푸터·로케일 |
| `SiteHeader` | `homepage-web/src/components/SiteHeader.jsx` | 공개 헤더·메뉴·KO/EN |
| `SiteFooter` | `homepage-web/src/components/SiteFooter.jsx` | 공개 푸터 |
| `PageHero` | `homepage-web/src/components/PageHero.jsx` | 하위 페이지 히어로 |
| `SeoHead` | `homepage-web/src/components/SeoHead.jsx` | 언어·메타 |
| 스타일 | `homepage-web/src/styles/site.css`, `tokens.css` | 시안 A |

규칙:

1. 위 요소는 `homepage-web`에서만 import 한다.
2. `office-web` 화면, `AuthLayout`, `OfficeShell`에서 홈 헤더·푸터·`SiteLayout`을 쓰지 않는다.
3. 홈 헤더·푸터를 사내 상단바·좌측 메뉴와 한 컴포넌트로 합치지 않는다.
4. 홈 공통을 고칠 때는 시안 A와 KO/EN 라우트를 유지한다.
5. 홈 토큰 파일은 `homepage-web/src/styles/tokens.css`에 둔다. 사내 `tokens.css`와 파일을 합치지 않는다.

홈 페이지 본문(히어로 카피, 실적 그리드 등)은 페이지 전용으로 둔다. 여러 홈 페이지가 반복해서 쓰는 헤더·푸터·히어로만 홈 공통이다.

---

## 7. 백엔드 연계

이 절은 호출 방법을 새로 정하지 않는다.

1. `office-web`과 `homepage-web`의 API 호출은 **Claude API 호출 표준**을 따른다.
2. 엔드포인트·필드·오류 코드는 해당 **OpenAPI**를 따른다.
   - 사내 로그인: `docs/api/office-auth.openapi.yaml`
   - 홈페이지 문의: `docs/api/homepage-inquiry.openapi.yaml`
3. Claude 가이드가 `develop`에 없으면, 새 호출 규칙을 이 문서나 프론트 코드에 만들지 않는다. 가이드가 올라오면 이 절에 문서 경로를 넣는다.
4. 화면 템플릿(레이아웃·슬롯·토큰)과 API 호출 규칙은 층을 나눈다. 레이아웃 컴포넌트가 임의의 fetch 규약을 갖지 않는다.
5. 로컬에서 `/api` 프록시는 기존 Vite 설정을 유지한다. `office-web` → 8080, `homepage-web` → 8081.

현재 참고 상태(표준이 아님): `office-web/src/api/auth.js`는 로그인 `fetch`만 있다. `homepage-web` 문의 폼은 아직 API에 연결되어 있지 않다. 연결 작업은 기존 OpenAPI를 따르고, Claude 가이드가 `develop`에 올라오면 그 표준에 맞춘다.

---

## 8. 공동작업자가 지킬 것

1. 사내 업무 화면은 `OfficeShell` 안에 두고, 페이지 슬롯(제목·설명·동작·본문)을 지킨다.
2. 로그인·비밀번호 변경은 `AuthLayout`을 쓴다.
3. 사내 색·글꼴은 `office-web/src/styles/tokens.css`와 Pretendard를 쓴다. UI 키트를 추가하지 않는다.
4. 홈페이지 헤더·푸터·`SiteLayout`은 `homepage-web` 안에서만 재사용한다.
5. 홈 화면을 사내 템플릿에 맞추거나, 사내 화면을 홈 헤더·푸터에 맞추지 않는다.
6. 홈페이지 CMS 등 관리 화면은 `office-web` + `OfficeShell`이다.
7. 토큰 파일은 앱별로 유지한다. 값이 다른 `--line` 등을 억지로 통일하지 않는다.
8. API를 호출하는 화면은 Claude 표준과 OpenAPI를 따른다. 이 문서에 없는 fetch/CSRF/오류 규칙을 만들지 않는다.
9. 권한 없는 메뉴를 숨겨도, 서버가 거부하면 화면은 그 결과를 따른다.
10. 규칙으로 표현하기 어려운 화면이 생기면 예외를 코드에 심지 말고, 이 문서를 고칠지 먼저 정한다.

---

## 9. 좋은 예 / 나쁜 예

좋은 예:

- 견적 목록을 `OfficeShell` 본문에 두고, 페이지 헤드에 제목과 「등록」 동작을 둔다.
- 홈 `/about`과 `/en/about`이 같은 `SiteHeader`·`SiteFooter`를 쓴다.
- 홈 문의 폼 제출은 이후 Claude 표준과 `homepage-inquiry.openapi.yaml`에 맞춘다.
- 사내 `--line`은 `#e4e4e4`를 유지하고, 홈 `--line`은 `#e6e6e6`를 유지한다.

나쁜 예:

- 사내 대시보드에 홈 `SiteHeader`를 붙인다.
- 홈 문의 페이지를 `OfficeShell`로 감싼다.
- `office-web`에 MUI `AppBar`를 넣어 상단바를 대체한다.
- 두 앱이 쓰라고 `shared/SiteHeader.jsx`를 루트에 만든다.
- 이 문서에 CSRF 헤더 이름·오류 매핑 표를 새로 적어 Claude 표준을 대체한다.
- 홈 `--accent`를 사내 버튼 기본색으로 쓴다.

---

## 10. 프론트 PR 리뷰 점검표

- [ ] 사내 로그인 후 화면이 `OfficeShell`(상단바 + 좌측 메뉴) 안에 있다
- [ ] 사내 페이지에 제목·본문 슬롯이 있고, 필요하면 설명·동작이 있다
- [ ] 로그인·비밀번호 변경이 `AuthLayout`이다
- [ ] 사내 글꼴이 Pretendard이고 Work Sans·`--en`을 사내에 넣지 않았다
- [ ] 사내 색이 `office-web/src/styles/tokens.css`를 쓴다
- [ ] UI 키트 의존성을 추가하지 않았다
- [ ] 사내 화면 폭이 768 / 1280 기준이다. ERP·PC 전용은 모바일에서 안내한다
- [ ] 홈 헤더·푸터·`SiteLayout`을 `office-web`에서 import 하지 않았다
- [ ] 홈 화면이 시안 A·`SiteLayout`을 유지한다
- [ ] 홈 공통 수정이 `homepage-web` 안에만 있다
- [ ] API 호출이 기존 OpenAPI와 모순되지 않는다. Claude 가이드가 있으면 그 가이드를 따른다
- [ ] fetch/CSRF/오류 규칙을 이 PR에서 새로 만들지 않았다
- [ ] 메뉴 숨김만으로 권한을 처리했다고 보지 않는다

---

## 11. 결정 이력

| 일자 | 내용 |
|---|---|
| 2026-12-12 | ERP PC 전용·최소 폭 1280px, 그룹웨어 모바일 768px 미만. 홈페이지는 일반 반응형 |
| 2026-12-16 | 홈 디자인 토큰·Pretendard·Work Sans, 시안 A, 라우트 KO/EN 확정 |
| 2026-12-18 | 화면 공통 템플릿은 `office-web` 기준. `AuthLayout`, `OfficeShell`, 페이지 슬롯, 사내 토큰. UI 키트 없음 |
| 2026-12-18 | 홈페이지 화면 구성은 예외. 시안 A·`SiteLayout` 유지. 사내 템플릿에 맞추지 않음 |
| 2026-12-18 | 홈 헤더·푸터 등 공통 요소는 `homepage-web` 전용. `office-web`과 공유하지 않음 |
| 2026-12-18 | 두 앱이 같이 맞출 화면 밖 항목은 백엔드 연계. Claude API 호출 표준과 기존 OpenAPI. 가이드가 `develop`에 없으면 착지 후 이 문서에 연결 |
| 2026-12-18 | 토큰 파일은 앱 로컬. 값이 같은 이름만 공유. 홈 브레이크포인트·Work Sans는 홈 전용. 사내 폭 768/1280 유지 |

---

## 버전 이력

| 버전 | 일자 | 내용 |
|---|---|---|
| v1.0 | 2026-12-18 | 확정. 버전 표기 시작(2026-12-18) |
