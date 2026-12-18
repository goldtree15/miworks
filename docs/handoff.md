# handoff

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
