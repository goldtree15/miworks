# decisions

결정 사항 누적. 상태: **확정** / **제안**(구현했지만 검토 필요) / **미확정**(결정 안 됨).

## 2026-12-17 사내 로그인 백엔드 (office-app)

근거: 그룹웨어 기획서 Q-115(세션·잠금·비밀번호), 최초 ID·비밀번호(확정 2026-12-12), Q-132·Q-133, ERP 기획서 §2.

| # | 항목 | 상태 | 내용 |
|---|---|---|---|
| D-AUTH-1 | 인증 방식 | 제안 | Spring Security + 서버 세션(`JSESSIONID`, HttpOnly, SameSite=Lax, 운영 Secure). 사용자 20명·단일 서버 전제. 서버가 여러 대가 되면 Spring Session(JDBC 등)으로 공유한다. JWT는 쓰지 않는다. |
| D-AUTH-2 | 유휴 로그아웃 | 확정(Q-115) | 30분(`server.servlet.session.timeout`). 모바일도 같다. |
| D-AUTH-3 | 로그인 실패 잠금 | 확정(Q-115) | 연속 5회 실패 시 `lock_yn='Y'`, 423. 잠긴 계정은 비밀번호를 확인하지 않는다. 성공 시 실패 횟수 0. 자동 해제 없음. 해제 API(관리자 해제·재설정 메일)는 사원관리 슬라이스. |
| D-AUTH-4 | 비밀번호 정책 | 제안 | 기획서 확정: 8자 이상 + 영문 + 숫자 + 특수문자. 추가 제안: 최대 64자, 공백 없는 ASCII만(bcrypt 72바이트 한계). |
| D-AUTH-5 | 재사용 금지 | 확정(Q-115) | 현재·직전 비밀번호 재사용 금지. V10 `prev_password_hash` 추가. |
| D-AUTH-6 | 첫 로그인 변경 강제 | 확정 | `pw_init_yn='Y'`면 변경 전까지 인증 API 외 `/api/**` 403 `PASSWORD_CHANGE_REQUIRED`(서버 필터). |
| D-AUTH-7 | 90일 변경 알람 | 확정(Q-115) | `pw_chg_dt` 후 90일이면 `passwordExpired=true`. 막지 않고 알람만. "유지"(`/password/keep`)는 `pw_chg_dt`를 갱신한다. |
| D-AUTH-8 | 해시 | 제안 | `DelegatingPasswordEncoder`(기본 `{bcrypt}`). 접두어로 알고리즘을 구분하므로 argon2id로 바꿀 수 있다. 해시 형식이 아닌 값(V7 자리표시)은 불일치로 처리. |
| D-AUTH-9 | 계정 존재 노출 | 제안 | 없는 ID와 틀린 비밀번호는 같은 401(없는 ID도 해시 비교 시간을 씀). 남은 횟수는 등록된 ID일 때만. 사용중지 계정은 비밀번호가 맞을 때만 403 `ACCOUNT_DISABLED`, 실패 횟수 미증가. |
| D-AUTH-10 | CSRF | 제안 | 쿠키 `XSRF-TOKEN` + 헤더 `X-XSRF-TOKEN`. 로그인만 예외(세션 없는 상태·JSON 본문만). 로그인 성공 시 토큰 재발급, 세션 ID 변경(세션 고정 방지). |
| D-AUTH-11 | 감사 로그 | 제안 | `tb_cm_audit_h`에 `LOGIN`, `LOGIN_FAIL`(reason: UNKNOWN_ID/BAD_PASSWORD/LOCKED/DISABLED), `ACCT_LOCK`, `LOGOUT`, `PW_CHANGE`(성공·현재 비밀번호 불일치), `PW_KEEP`. 없는 ID 실패는 입력값을 남기지 않는다(login_id NULL). 세션 만료 로그아웃은 기록하지 않는다(미확정). AUDIT_TP 공통코드는 미확정이라 상수. |
| D-AUTH-12 | 권한 표현 | 제안 | 세션 principal `LoginUser`(roles, modules). Spring 권한 `ROLE_{역할}`, `MODULE_{SYS_CD}`. 업무 API는 이 권한으로 서버 검사한다. 모듈 권한이 없어도 로그인은 된다(Q-133). |
| D-AUTH-13 | 로컬 시드 비밀번호 | 제안 | V7 자리표시 해시는 local 프로필에서 환경 변수 `MIWORKS_AUTH_DEV_INIT_PASSWORD`가 있으면 그 값의 해시로 바꾼다(`pw_init_yn='Y'` 유지). 값은 저장소에 두지 않는다. 환경별 SQL 분기 대신 앱 코드로 처리. |
| D-AUTH-14 | 클라이언트 IP | 미확정 | remoteAddr만 사용. 네이버 클라우드 LB 구성 확정 후 X-Forwarded-For 처리. |
| D-AUTH-15 | 일시 기준 | 제안 | `last_login_dt`, `pw_chg_dt`, `lock_dt`, `upd_dt`, 감사 `log_dt`는 앱에서 UTC로 넣는다(D-INQ-9와 같은 기준). |
| D-AUTH-16 | Flyway 위치 | 제안 | 새 마이그레이션은 `db/migration/table/`에 둔다(폴더 재구성 진행 중). 번호 V10(열린 PR #14가 V9). |

### 범위 밖(이번에 하지 않음)
- 잠금 해제·임시 비밀번호 발급·재설정 메일(사원관리 슬라이스, 메일 호스팅 미확정)
- 90일 미접속 사용권한 회수 배치(Q-133)
- 최초 접속 개인정보 활용 동의
- 관리자 메뉴 비밀번호 재확인(Q-115)
- 동시 로그인 제한(기획서에 없음)
- 프론트 연동(Cursor: `office-web/src/api/auth.js`에 CSRF 헤더·`/me`·비밀번호 변경 화면)
