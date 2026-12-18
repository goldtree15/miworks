# decisions

결정 사항 누적. 상태: **확정** / **제안**(구현했지만 검토 필요) / **미확정**(결정 안 됨).

## 2026-12-17 홈페이지 문의 접수 API

| # | 항목 | 상태 | 내용 |
|---|---|---|---|
| D-INQ-1 | 접수번호 형식 | 제안(미확정) | `INQ-YYYYMMDD-NNNN`. 일자는 Asia/Seoul 기준, 일자별 1부터 증가(9999 초과 시 자릿수가 늘어남). table/V8 `tb_hp_inquiry_no_seq`에 UPSERT … RETURNING으로 채번해서 동시 제출에도 중복이 없다. 문의 저장이 롤백되면 번호 증가도 롤백된다. 프론트는 형식을 파싱하지 않는다. **2026-12-18**: 채번 테이블을 공통 `tb_cm_numbering_m`(numbering_tp=`INQ`, sub_tp=`-`, base_date=KST 접수일)으로 바꿨다(D-NAME-8). 형식은 그대로 미확정. |
| D-INQ-2 | 스팸 방지 | 제안 | 허니팟 필드 `website`(값이 있으면 저장 없이 가짜 201) + IP별 제출 횟수 제한(메모리, 기본 10분 5건, `miworks.inquiry.rate-limit.*`). 허용된 제출만 센다(400은 제외). 서버가 여러 대가 되면 공유 저장소로 바꿔야 한다. CAPTCHA는 하지 않는다. |
| D-INQ-3 | 클라이언트 IP | 제안 | 기본은 접속 IP(remoteAddr). `miworks.inquiry.trust-forwarded-for=true`일 때만 X-Forwarded-For의 **마지막** 값(신뢰 프록시 1단 전제)을 쓴다. 네이버 클라우드 로드밸런서 구성이 정해지면 다시 본다. |
| D-INQ-4 | 코드 검증 기준 | 제안 | `langTp`, `inquiryTp`는 enum이 아니라 공통코드 `tb_cm_code_d`(group LANG_TP/INQ_TP, use_yn='Y') 기준으로 검사한다. 코드를 추가·중지하면 코드 변경 없이 반영된다. |
| D-INQ-5 | 공개 제출 감사 로그 | 제안 | 공개 제출은 로그인 주체가 없으므로 `tb_cm_audit_h`에 남기지 않는다(reg_id='HP_GUEST'). 감사 로그는 그룹웨어 문의함에서 사내 사용자가 개인정보를 열람·변경할 때 적용한다(문의함 슬라이스에서 설계). |
| D-INQ-6 | 개인정보 로그 | 확정(규칙) | 이름·연락처·이메일·본문은 로그에 남기지 않는다. 접수번호만 남긴다. 허니팟·횟수 제한도 IP 없이 사실만 남긴다. |
| D-INQ-7 | 담당자 메일 알림 | 미확정 | 대표 메일 주소(design@miws.co.kr는 추정)와 SMTP·메일 호스팅이 정해지지 않아 구현하지 않았다. 확장 지점: 저장 후 `InquirySubmittedEvent(seq, inquiryNo)`를 발행한다(리스너 없음). 붙일 때는 `@TransactionalEventListener(phase = AFTER_COMMIT)`로 한다. |
| D-INQ-8 | 문의 처리 상태 코드 | 미확정(값) · 그룹명 확정 | **그룹명 `INQ_STS`로 확정(2026-12-18, 명명규칙 `_st` 폐기 → `_sts`)**. 새 data 버전에서 `INQ_ST` → `INQ_STS`로 옮기고 컬럼 `inquiry_st` → `inquiry_sts`로 바꾼다(`db-naming-rules.md` 부록 A.2). 코드 값 구성은 아직 미확정: data/V3 시드 = REQ(요청)/RECV(접수)/REPLY(회신)/HOLD(보류). 그룹웨어 기획서 §6 제안은 접수→확인중→답변완료(+보류, 종결)로 서로 다르다. 이번 작업에서는 바꾸지 않았고 신규 제출은 REQ로 저장한다. 문의함 슬라이스 전에 정한다. |
| D-INQ-9 | 일시 저장 기준 | 확정 · 코드 전환 완료(2026-12-18) | 일자·일시는 **KST(Asia/Seoul)** 기준. `TIMESTAMP`(without time zone)에 KST 벽시계 시각을 저장한다. 기존 UTC 설정은 2026-12-18 KST로 전환했다(`hibernate.jdbc.time_zone: Asia/Seoul`, 접속 세션 `SET TIME ZONE 'Asia/Seoul'`, `Clock` Asia/Seoul)(`db-naming-rules.md` §2.7, 부록 A.5). 응답 `receivedAt`은 +09:00 그대로. DB 기본값(CURRENT_TIMESTAMP)도 KST 세션 기준으로 맞춘다. |
| D-INQ-10 | 엔티티 위치 | 제안 | 문의 엔티티는 지금은 `homepage-app`에 둔다. 그룹웨어 문의함(office-app)에서도 쓰게 되면 `common` 또는 `groupware`로 옮긴다. |
| D-INQ-11 | CORS | 확정 | homepage-web Vite가 `/api`를 8081로 프록시하므로 CORS 설정을 추가하지 않았다. |
| D-INQ-12 | Testcontainers 버전 | 확정 | Docker Engine 29+(최소 API 1.41)에서 Boot 3.4.1 BOM의 Testcontainers 1.20.x가 실패해 homepage-app에서 1.21.4 BOM으로 올렸다. |

### 범위 밖(이번에 하지 않음)
- 담당자 알림 메일, 카카오톡 알림
- 첨부파일(table/V7에서도 범위 밖)
- 그룹웨어 문의함(목록·상세·상태 변경·답장 메일)
- 1년 경과 개인정보 파기 배치(expire_dt, pi_del_yn)
- CAPTCHA
- 공개 제출 감사 로그(D-INQ-5)

## 2026-12-17 사내 로그인 백엔드 (office-app)

근거: 그룹웨어 기획서 Q-115(세션·잠금·비밀번호), 최초 ID·비밀번호(확정 2026-12-12), Q-132·Q-133, ERP 기획서 §2.

| # | 항목 | 상태 | 내용 |
|---|---|---|---|
| D-AUTH-1 | 인증 방식 | 제안 | Spring Security + 서버 세션(`JSESSIONID`, HttpOnly, SameSite=Lax, 운영 Secure). 사용자 20명·단일 서버 전제. 서버가 여러 대가 되면 Spring Session(JDBC 등)으로 공유한다. JWT는 쓰지 않는다. |
| D-AUTH-2 | 유휴 로그아웃 | 확정(Q-115) | 30분(`server.servlet.session.timeout`). 모바일도 같다. |
| D-AUTH-3 | 로그인 실패 잠금 | 확정(Q-115) | 연속 5회 실패 시 `lock_yn='Y'`, 423. 잠긴 계정은 비밀번호를 확인하지 않는다. 성공 시 실패 횟수 0. 자동 해제 없음. 해제 API(관리자 해제·재설정 메일)는 사원관리 슬라이스. |
| D-AUTH-4 | 비밀번호 정책 | 제안 | 기획서 확정: 8자 이상 + 영문 + 숫자 + 특수문자. 추가 제안: 최대 64자, 공백 없는 ASCII만(bcrypt 72바이트 한계). |
| D-AUTH-5 | 재사용 금지 | 확정(Q-115) | 현재·직전 비밀번호 재사용 금지. table/V9 `prev_password_hash` 추가. |
| D-AUTH-6 | 첫 로그인 변경 강제 | 확정 | `pw_init_yn='Y'`면 변경 전까지 인증 API 외 `/api/**` 403 `PASSWORD_CHANGE_REQUIRED`(서버 필터). |
| D-AUTH-7 | 90일 변경 알람 | 확정(Q-115) | `pw_chg_dt` 후 90일이면 `passwordExpired=true`. 막지 않고 알람만. "유지"(`/password/keep`)는 `pw_chg_dt`를 갱신한다. |
| D-AUTH-8 | 해시 | 제안 | `DelegatingPasswordEncoder`(기본 `{bcrypt}`). 접두어로 알고리즘을 구분하므로 argon2id로 바꿀 수 있다. 해시 형식이 아닌 값(data/V2 자리표시)은 불일치로 처리. |
| D-AUTH-9 | 계정 존재 노출 | 제안 | 없는 ID와 틀린 비밀번호는 같은 401(없는 ID도 해시 비교 시간을 씀). 남은 횟수는 등록된 ID일 때만. 사용중지 계정은 비밀번호가 맞을 때만 403 `ACCOUNT_DISABLED`, 실패 횟수 미증가. |
| D-AUTH-10 | CSRF | 제안 | 쿠키 `XSRF-TOKEN` + 헤더 `X-XSRF-TOKEN`. 로그인만 예외(세션 없는 상태·JSON 본문만). 로그인 성공 시 토큰 재발급, 세션 ID 변경(세션 고정 방지). |
| D-AUTH-11 | 감사 로그 | 제안 | `tb_cm_audit_h`에 `LOGIN`, `LOGIN_FAIL`(reason: UNKNOWN_ID/BAD_PASSWORD/LOCKED/DISABLED), `ACCT_LOCK`, `LOGOUT`, `PW_CHANGE`(성공·현재 비밀번호 불일치), `PW_KEEP`. 없는 ID 실패는 입력값을 남기지 않는다(login_id NULL). 세션 만료 로그아웃은 기록하지 않는다(미확정). AUDIT_TP 공통코드는 미확정이라 상수. **2026-12-18 확정(명명규칙)**: 감사 `log_dt`를 없애고 `reg_dt`(발생 일시) 하나만 쓴다. `reg_id`는 NOT NULL, 로그인 전 행위(없는 ID 실패 등)는 `ANONYMOUS`. 사유 `reason` → `action_desc` `VARCHAR(1000)`, `target_type_cd` → `target_tp`, `target_id` → `target_key`. `result_cd` 유지(`db-naming-rules.md` 부록 A.2·A.4). |
| D-AUTH-12 | 권한 표현 | 제안 | 세션 principal `LoginUser`(roles, modules). Spring 권한 `ROLE_{역할}`, `MODULE_{SYS_CD}`. 업무 API는 이 권한으로 서버 검사한다. 모듈 권한이 없어도 로그인은 된다(Q-133). |
| D-AUTH-13 | 로컬 시드 비밀번호 | 제안 | data/V2 자리표시 해시는 local 프로필에서 환경 변수 `MIWORKS_AUTH_DEV_INIT_PASSWORD`가 있으면 그 값의 해시로 바꾼다(`pw_init_yn='Y'` 유지). 값은 저장소에 두지 않는다. 환경별 SQL 분기 대신 앱 코드로 처리. |
| D-AUTH-14 | 클라이언트 IP | 미확정 | remoteAddr만 사용. 네이버 클라우드 LB 구성 확정 후 X-Forwarded-For 처리. |
| D-AUTH-15 | 일시 기준 | 확정 · 코드 전환 완료(2026-12-18) | `last_login_dt`, `pw_chg_dt`, `lock_dt`, `upd_dt`, 감사 `reg_dt`는 **KST(Asia/Seoul)** 기준으로 저장한다(D-INQ-9와 같은 기준). 기존 UTC 코드·설정은 2026-12-18 KST로 전환했다(`db-naming-rules.md` 부록 A.5). 감사 `log_dt`는 없앤다(D-AUTH-11). |
| D-AUTH-16 | Flyway 위치 | 제안 | 새 마이그레이션은 `db/migration/table/`에 둔다(`docs/db-migration.md`). 폴더별 넘버링 전환 후 번호 table/V9. |

### 범위 밖(이번에 하지 않음)
- 잠금 해제·임시 비밀번호 발급·재설정 메일(사원관리 슬라이스, 메일 호스팅 미확정)
- 90일 미접속 사용권한 회수 배치(Q-133)
- 최초 접속 개인정보 활용 동의
- 관리자 메뉴 비밀번호 재확인(Q-115)
- 동시 로그인 제한(기획서에 없음)
- 프론트 연동(Cursor: `office-web/src/api/auth.js`에 CSRF 헤더·`/me`·비밀번호 변경 화면)

## 2026-12-18 DB 명명규칙 확정

기준 문서: [`db-naming-rules.md`](db-naming-rules.md) (상태 확정, 2026-12-18). 상세 결정 기록은 그 문서 §11.1. 현행 스키마와 어긋나는 부분은 부록 A에 정리했고, 스키마 적용 방식(새 Flyway 버전 등)은 별도로 정한다.

| # | 항목 | 상태 | 내용 |
|---|---|---|---|
| D-NAME-1 | 원칙 | 확정 | 규칙에 예외를 두지 않는다. 새 규칙·설계는 유지보수 난이도가 올라가지 않게 정한다. |
| D-NAME-2 | 테이블명 | 확정 | `tb_{hp\|gw\|erp\|cm}_{정보}_{m\|d\|h\|s}`. 정보 구간은 단어 사전 단어만 쓴다. `seq`는 정보 구간 금지어. |
| D-NAME-3 | 문자열 타입 | 확정 | 문자열은 모두 `VARCHAR`(`CHAR` 미사용). 긴 본문은 `_cont` `VARCHAR(4000)`(`TEXT` 미사용). |
| D-NAME-4 | 코드 도메인 | 확정 | `_cd`·`_tp`·`_sts`는 모두 `VARCHAR(20)`. `_st`·`_stat`는 금지(`_sts`). 여부는 `_yn` `VARCHAR(1)`. |
| D-NAME-5 | 접미 | 확정 | 접미는 컬럼 이름 맨 끝(`work_en_nm`). `_id`는 로그인 아이디 전용, 그 밖의 키는 `_key` `VARCHAR(50)`. `_seq`는 다른 테이블 PK 참조(`BIGINT`). 일자는 `_date`, 일시는 `_dt`. `_nm`은 명칭, 건수는 `_cnt`. |
| D-NAME-6 | 무접미 도메인 | 확정 | 새 무접미 컬럼은 도메인 표에 먼저 등록. 경로 `_uri`, 사유 `_desc`, 전화번호 `_tel`. 이메일 254, 전화 20, URI 300, IP 45, UA 300, 해시 255, 버전 20. |
| D-NAME-7 | 시간 기준 | 확정 | 모든 일자·일시는 KST(D-INQ-9, D-AUTH-15). |
| D-NAME-8 | 공통 채번 | 확정 | 업무별 채번 테이블 대신 `tb_cm_numbering_m`(`numbering_tp`·`sub_tp`·`base_date`·`issue_cnt`) 하나. `tb_hp_inquiry_no_seq`는 이관 후 삭제 예정(D-INQ-1 채번 방식 변경). |
| D-NAME-9 | 감사 로그 | 확정 | `reg_id` NOT NULL(로그인 전 `ANONYMOUS`), `log_dt` 제거(`reg_dt` 사용), `result_cd` 유지(D-AUTH-11). |
| D-NAME-10 | `schema_marker` | 확정 | 운영·공유 DB가 없는 지금 table/V1·data/V1을 수정해 없애고 로컬 DB를 1회 초기화한다. 「적용된 마이그레이션 수정 금지」의 1회성 예외, 운영 DB 생성 이후 불가. 실제 수정은 스키마 작업 때. 같은 방식으로 table/V1~V9·data/V1~V4 전체를 확정 규칙대로 재작성했다(2026-12-18, `db-migration.md`). |
