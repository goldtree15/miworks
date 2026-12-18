# handoff

## 2026-12-19 기준 CRUD 화면 템플릿 확정 — 공통코드 관리 (Claude, 브랜치 `claude/project-thread-c319nm`, WBS P1-01)

- 사용자 결정: 공통코드 관리 화면을 백엔드부터 React 화면까지 끝까지 만들어 기준 화면으로 삼는다(이전 의도 문서에서는 화면을 범위 밖으로 뒀으나 이번에 포함).
- 백엔드: 공통코드 API 점검 결과 보완할 것 없음(코드 변경 없음).
- office-web: 세션·메뉴 가드(`src/app/session.jsx`: `AppRoot`·`OfficeRoute`·`useMenuAuth`), 화면 공통 훅(`src/app/api-hooks.js`), 알림(`src/app/notice.jsx`), 조각(`src/components/Field·Pagination·CodeSelect`), 기본 스타일 `src/styles/ui.css`, 화면 `src/pages/cm/codes/`(목록·등록/상세·코드 패널·routes). 로그인 화면을 `sessionApi`로 연결하고 비밀번호 변경 화면(`/password`)을 추가. 옛 로그인 stub `src/api/auth.js` 삭제. `OfficeShell`에 `homeTo`·`onLogout`·`menuNote` prop 추가(기본값은 예전과 같음).
- 규칙 문서: `docs/react-screen-template.md` v1.1 7.1절(기준 업무 화면 구성·화면 규칙·새 화면 만들기 순서).
- 검증: `npm run build` 통과. 임시 PostgreSQL(5543)·office-app(8180)·vite(5183)로 브라우저에서 로그인 → 첫 로그인 비밀번호 변경(정책 오류 표시 포함) → 목록·검색·정렬 → 그룹 등록(형식·필수·중복 오류) → 코드 추가·사용 중지 → 없는 그룹 404 → 권한 회수 후 저장 403(버튼 사라짐) → 로그아웃 → `next`로 복귀 확인.
- Cursor 할 일: 기준 화면 디자인 다듬기(`ui.css` 클래스는 유지), 정식 버튼·입력·표 컴포넌트 선정 시 `ui-*`를 대체.
- 미확정: 엑셀 내보내기, 화면 이탈 시 작성 중 확인, 동시 수정 충돌 표시.
- 후속: 견적 준비(슬라이스 1, 자료 없이 가능한 부분)를 이 템플릿 기준으로 진행.


## 2026-12-18 API 공통 규약·메뉴 권한 검사·공통코드 관리 API (Claude, 브랜치 `claude/project-thread-8d7qbq`)

- 규칙 문서: `docs/api-guide.md`(화면-백엔드 연계 표준 + 백엔드 CRUD 규칙, 확정 v1.0), 결정 `docs/decisions.md` D-API-1~11, 계약 `docs/api/office-code.openapi.yaml`(신규)·`office-auth.openapi.yaml` 0.2.0.
- 사용자 결정: JSON 여부 값 `"Y"`/`"N"`(이름 끝 `Yn`), 업무 권한은 메뉴 CRUD 권한표 + 모듈 권한으로 매 요청 검사.
- 코드: `common` `api`(ErrorCode·ApiError·ApiException·PageQuery·PageResponse·ListResponse·Likes), `audit`(AuditLogger 이동, AuditContext), `code`(공통코드 엔티티·서비스), `BaseEntity` 기본 컬럼화, JVM timezone 고정. `office-app` `web`(전역 예외 핸들러, +09:00 Jackson, 감사 컨텍스트), `permission`(@MenuAuth·@LoginOnly·@PublicApi, 인터셉터, `/api/auth/menus`), `code`(컨트롤러·DTO). homepage-app도 공통 `ApiError` 사용.
- 시드: data/V5(YN_CD·SYS_CD·NUMBERING_TP), data/V6(CM_CODE 메뉴·ADMIN 권한·admin CM 모듈). 새 버전 추가라 로컬 DB 초기화는 필요 없다.
- 검증: `./gradlew test` office-app 26건(공통코드 11, 권한 선언 1 포함)·homepage-app 11건 통과.
- Cursor 할 일: `docs/api-guide.md` 1부(2~10장) 기준으로 공통 fetch 래퍼(CSRF·401·CSRF_INVALID 재시도), 로그인 응답 필드 변경(`pwInitYn`·`pwExpiredYn`), `/api/auth/menus` 메뉴·버튼, 공통코드 관리 화면.
- 샘플(의도 `docs/intent/crud-skeleton-and-api-client.md`): 백엔드 복사용 뼈대 `templates/backend-crud/`(ERP 항목 예시로 복사해 컴파일·테스트 4건 통과 확인 후 폐기), office-web 공통 클라이언트 `src/api/client.js`·`session.js`·`codes.js`, 개발 전용 `/dev/api-check`(운영 빌드 제외 확인). 클라우드에서 office-app(local)+vite+Playwright로 로그인→비밀번호 변경→메뉴→목록·등록·409·400·CSRF 재시도 연계 확인.
- 로컬 연계 확인 메모: data/V4가 시드 사용자 비밀번호를 정해 둬서 `MIWORKS_AUTH_DEV_INIT_PASSWORD`는 자리표시 값일 때만 쓰인다.
- 후속: `CmUser`를 common으로 이관, 데이터 범위(부서·권한 범위), MENU_TP·AUDIT_TP, 견적(사용자 확인 후).

## 2026-12-18 DB 명명규칙 확정 · 초기 SQL 재작성 · KST 전환 (Claude, 브랜치 `claude/db-naming-rules`, 로컬 커밋만)

- 명명규칙 확정: 공동작업자용 가이드 `docs/db-naming-guide.md`(PR #23, develop 머지). 결정 요약은 `docs/decisions.md` D-NAME-1~10.
- **초기 Flyway SQL 재작성(1회성 예외)**: table/V1~V9, data/V1~V4를 확정 규칙대로 다시 썼다. `schema_marker` 제거, 채번은 공통 `tb_cm_numbering_m`. 상세 `docs/db-migration.md` 「초기 SQL 재작성」.
- 코드: `HpInquiry`(inquiry_sts·inquiry_cont·expire_date, CHAR trim 제거), `InquiryNoGenerator`(공통 채번 UPSERT, numbering_tp=INQ), `AuditLogger`(action_desc·target_tp·reg_dt, 로그인 전 reg_id=ANONYMOUS), `CmUser`·`AuthService`(VARCHAR, TRIM 제거), KST 전환(yml `time_zone: Asia/Seoul`, Hikari `SET TIME ZONE 'Asia/Seoul'`, `Clock`/`LocalDateTime.now`를 Asia/Seoul로, docker `TZ`/`PGTZ`).
- API 계약은 바꾸지 않았다: 요청 필드 `inquiryDesc`는 그대로이고 DB 컬럼만 `inquiry_cont`. `inquiryCont`로 바꿀지는 Cursor(API 계약 담당)와 협의.
- 검증: `./gradlew build`(JDK 21) 성공, InquiryApiTest 11건·AuthApiTest 14건 통과. 로컬 DB 초기화 후 office-app 기동 시 table V1~V9·data V1~V4 적용, 로그인 실패·문의 접수 호출로 reg_dt가 KST인 것 확인.
- **Cursor·다른 기기도 로컬 DB를 한 번 초기화해야 한다**(`docs/db-migration.md`). 초기화 전 덤프 백업은 저장소 밖에 있다.
- 후속: 공통코드 시드(YN_CD·SYS_CD·EMP_TP·ROLE_TP·NUMBERING_TP 등, 현재는 LANG_TP·INQ_STS·INQ_TP만), 보류 그룹 MENU_TP·AUDIT_TP 재검토, D-INQ-8 문의 상태 값 확정.


## 2026-12-17 홈페이지 시안 A HTML 원본 반영

- Agent Store에만 있던 `internal/homepage-draft-src/`(시안 A KO/EN HTML·fonts·build 스크립트)를 저장소에 추가.
- 브랜치 감사: 기존 feature/claude 브랜치 unique 커밋은 squash 머지로 develop에 이미 반영됨. Origin draft-review #6/#7 대시보드는 PR #15 `groupware-mockup-src`와 동일 크기.

## 2026-12-17 Flyway 폴더별 넘버링 (Claude, 브랜치 `claude/project-thread-xpxt8p`)

- `table/`과 `data/`가 각자 V1부터 번호를 매긴다. office-app 기동 시 table → data 순서로 Flyway를 두 번 실행한다(`common` `FlywayTableDataConfig`, 이력 `flyway_schema_history` / `flyway_data_history`).
- 섞여 있던 시드를 분리: V1 마커 → `data/V1`, V8 공통코드 → `data/V3`. 시드 사용자는 `data/V2`.
- **기존 로컬 DB는 한 번 초기화해야 한다**(번호가 바뀌어 검증 실패). `docs/db-migration.md`의 "기존 로컬 DB 전환" 참고.

## 최근 (2026-12-17 Asia/Seoul) — 사내 로그인 백엔드

- office-app에 Spring Security 세션 로그인 구현: `POST /api/auth/login`, `GET /api/auth/me`, `GET /api/auth/csrf`, `POST /api/auth/logout`, `POST /api/auth/password`, `POST /api/auth/password/keep`.
- 계약: `docs/api/office-auth.openapi.yaml`, 결정: `docs/decisions.md` D-AUTH-*.
- 스키마: `db/migration/table/V9__cm_user_prev_password.sql`(직전 비밀번호 해시, 폴더별 넘버링 전 V10).
- 로컬 로그인 시험: 환경 변수 `MIWORKS_AUTH_DEV_INIT_PASSWORD`(정책 충족 값)를 주고 office-app(local) 기동 → 시드 사용자(admin, emp01 …) 초기 비밀번호 설정, 첫 로그인 시 변경 강제.
- 프론트 할 일(Cursor): 상태 변경 요청에 `X-XSRF-TOKEN` 헤더, 앱 진입 시 `/api/auth/me`, `passwordChangeRequired`면 변경 화면, `passwordExpired`면 변경/유지 알람, 401이면 로그인 화면.
- 다음(백엔드): 잠금 해제·임시 비밀번호 발급(사원관리), 업무 API 권한 검사에 `ROLE_*`/`MODULE_*` 적용.

## 2026-12-17 홈페이지 문의 접수 백엔드

- 브랜치 `claude/project-thread-lhy2ww` (develop 기준).
- `homepage-app`에 `POST /api/public/inquiries` 구현(패키지 `kr.co.miws.homepage.inquiry`).
  - 계약: `docs/api/homepage-inquiry.openapi.yaml` (Cursor는 이 문서 기준으로 contact 폼 연동)
  - 결정·미확정: `docs/decisions.md` (D-INQ-1~12)
- `tb_hp_inquiry_no_seq`(`db/migration/table/V8`, 폴더별 넘버링 전 V9): 접수번호 일자별 채번 카운터. office-app 기동 시 적용된다.
- 테스트: `homepage-app` `InquiryApiTest`(Testcontainers PostgreSQL, 11건). Docker가 켜져 있어야 한다.
  - 로컬 실행: JAVA_HOME을 JDK 21로 두고 `./gradlew build`.
- 다음 할 일
  - Cursor: homepage-web contact 폼을 API에 연결(허니팟 `website` 숨김 필드, `consentYn: "Y"`, fieldErrors code로 KO/EN 문구 표시, 429 처리).
  - 미확정 정리: 처리 상태 코드(D-INQ-8), 접수번호 형식(D-INQ-1), 알림 메일(D-INQ-7).
  - 그룹웨어 문의함 슬라이스(목록·상세·상태 변경, 개인정보 열람 감사 로그).

## 2026-12-17 Flyway 폴더 분류 (Claude, 브랜치 `claude/project-thread-xpxt8p`)

- `db/migration`을 `table/`(V1~V6, V8), `data/`(V7)로 나눔. 파일명·내용 그대로라 이미 적용된 DB도 검증 통과(로컬 PostgreSQL 16에서 확인).
- 규칙: `docs/db-migration.md`, Cursor 규칙 `.cursor/rules/db-migration.mdc`.
- PR #14의 `V9__hp_inquiry_no_seq.sql`도 `table/`로 옮김.

## 이전 (2026-12-16 Asia/Seoul)

- 시안 A → `homepage-web` React SPA 포트 진행 (브랜치 `cursor/homepage-draft-a-react-95e7`).
- 라우트 KO `/`…`/contact`, EN `/en`…. 정적 콘텐츠 + CMS 슬롯. `homepage-app`이 Vite dist 서빙.
- 미리보기: `cd homepage-web && npm run dev` → http://127.0.0.1:5500 (Hyper-V 제외 포트·::1 EACCES 회피)
