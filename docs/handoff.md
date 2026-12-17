# handoff

## 최근 (2026-12-17 Asia/Seoul) — 홈페이지 문의 접수 백엔드

- 브랜치 `claude/project-thread-lhy2ww` (develop 기준).
- `homepage-app`에 `POST /api/public/inquiries` 구현(패키지 `kr.co.miws.homepage.inquiry`).
  - 계약: `docs/api/homepage-inquiry.openapi.yaml` (Cursor는 이 문서 기준으로 contact 폼 연동)
  - 결정·미확정: `docs/decisions.md` (D-INQ-1~12)
- V9 `tb_hp_inquiry_no_seq`(`db/migration/table/`): 접수번호 일자별 채번 카운터. office-app 기동 시 적용된다.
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
