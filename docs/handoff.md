# handoff

## 최근 (2026-12-17 Asia/Seoul) — 사내 로그인 백엔드

- office-app에 Spring Security 세션 로그인 구현: `POST /api/auth/login`, `GET /api/auth/me`, `GET /api/auth/csrf`, `POST /api/auth/logout`, `POST /api/auth/password`, `POST /api/auth/password/keep`.
- 계약: `docs/api/office-auth.openapi.yaml`, 결정: `docs/decisions.md` D-AUTH-*.
- 스키마: V10 `db/migration/table/V10__cm_user_prev_password.sql`(직전 비밀번호 해시).
- 로컬 로그인 시험: 환경 변수 `MIWORKS_AUTH_DEV_INIT_PASSWORD`(정책 충족 값)를 주고 office-app(local) 기동 → 시드 사용자(admin, emp01 …) 초기 비밀번호 설정, 첫 로그인 시 변경 강제.
- 프론트 할 일(Cursor): 상태 변경 요청에 `X-XSRF-TOKEN` 헤더, 앱 진입 시 `/api/auth/me`, `passwordChangeRequired`면 변경 화면, `passwordExpired`면 변경/유지 알람, 401이면 로그인 화면.
- 다음(백엔드): 잠금 해제·임시 비밀번호 발급(사원관리), 업무 API 권한 검사에 `ROLE_*`/`MODULE_*` 적용.

## 최근 (2026-12-16 Asia/Seoul)

- 시안 A → `homepage-web` React SPA 포트 진행 (브랜치 `cursor/homepage-draft-a-react-95e7`).
- 라우트 KO `/`…`/contact`, EN `/en`…. 정적 콘텐츠 + CMS 슬롯. `homepage-app`이 Vite dist 서빙.
- 미리보기: `cd homepage-web && npm run dev` → http://127.0.0.1:5500 (Hyper-V 제외 포트·::1 EACCES 회피)
