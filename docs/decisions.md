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
| D-INQ-9 | 일시 저장 기준 | 확정 · 코드 전환 완료(2026-12-18) | 일자·일시는 **KST(Asia/Seoul)** 기준. `TIMESTAMP`(without time zone)에 KST 벽시계 시각을 저장한다. 기존 UTC 설정은 2026-12-18 KST로 전환했다(`hibernate.jdbc.time_zone: Asia/Seoul`, 접속 세션 `SET TIME ZONE 'Asia/Seoul'`, `Clock` Asia/Seoul)(`db-naming-rules.md` §2.7, 부록 A.5). 응답 `regDt`(2026-12-19 `receivedAt`에서 이름 변경, D-NAME-11)은 +09:00 그대로. DB 기본값(CURRENT_TIMESTAMP)도 KST 세션 기준으로 맞춘다. |
| D-INQ-10 | 엔티티 위치 | 제안 | 문의 엔티티는 지금은 `homepage-app`에 둔다. 그룹웨어 문의함(office-app)에서도 쓰게 되면 `common` 또는 `groupware`로 옮긴다. |
| D-INQ-11 | CORS | 확정 | homepage-web Vite가 `/api`를 8081로 프록시하므로 CORS 설정을 추가하지 않았다. |
| D-INQ-12 | Testcontainers 버전 | 확정 | Docker Engine 29+(최소 API 1.41)에서 Boot 3.4.1 BOM의 Testcontainers 1.20.x가 실패해 homepage-app에서 1.21.4 BOM으로 올렸다. |

### 범위 밖(이번에 하지 않음)
- 담당자 알림 메일, 카카오톡 알림
- ~~첨부파일~~ → 2026-12-19 반영(D-FILE-1~6)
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
| D-AUTH-5 | 재사용 금지 | 확정(Q-115) | 현재·직전 비밀번호 재사용 금지. table/V9 `prev_password_hash` 추가(2026-12-19 재정렬 후 table/V1 CREATE에 포함, D-MIG-2). |
| D-AUTH-6 | 첫 로그인 변경 강제 | 확정 | `pw_init_yn='Y'`면 변경 전까지 인증 API 외 `/api/**` 403 `PASSWORD_CHANGE_REQUIRED`(서버 필터). |
| D-AUTH-7 | 90일 변경 알람 | 확정(Q-115) | `pw_chg_dt` 후 90일이면 `passwordExpired=true`. 막지 않고 알람만. "유지"(`/password/keep`)는 `pw_chg_dt`를 갱신한다. |
| D-AUTH-8 | 해시 | 제안 | `DelegatingPasswordEncoder`(기본 `{bcrypt}`). 접두어로 알고리즘을 구분하므로 argon2id로 바꿀 수 있다. 해시 형식이 아닌 값(data/V2 자리표시)은 불일치로 처리. |
| D-AUTH-9 | 계정 존재 노출 | 제안 | 없는 ID와 틀린 비밀번호는 같은 401(없는 ID도 해시 비교 시간을 씀). 남은 횟수는 등록된 ID일 때만. 사용중지 계정은 비밀번호가 맞을 때만 403 `ACCOUNT_DISABLED`, 실패 횟수 미증가. |
| D-AUTH-10 | CSRF | 제안 | 쿠키 `XSRF-TOKEN` + 헤더 `X-XSRF-TOKEN`. 로그인만 예외(세션 없는 상태·JSON 본문만). 로그인 성공 시 토큰 재발급, 세션 ID 변경(세션 고정 방지). |
| D-AUTH-11 | 감사 로그 | 제안 | `tb_cm_audit_h`에 `LOGIN`, `LOGIN_FAIL`(reason: UNKNOWN_ID/BAD_PASSWORD/LOCKED/DISABLED), `ACCT_LOCK`, `LOGOUT`, `PW_CHANGE`(성공·현재 비밀번호 불일치), `PW_KEEP`. 없는 ID 실패는 입력값을 남기지 않는다(login_id NULL). 세션 만료 로그아웃은 기록하지 않는다(미확정). AUDIT_TP 공통코드는 미확정이라 상수. **2026-12-18 확정(명명규칙)**: 감사 `log_dt`를 없애고 `reg_dt`(발생 일시) 하나만 쓴다. `reg_id`는 NOT NULL, 로그인 전 행위(없는 ID 실패 등)는 `ANONYMOUS`. 사유 `reason` → `action_desc` `VARCHAR(1000)`, `target_type_cd` → `target_tp`, `target_id` → `target_key`. `result_cd` 유지(`db-naming-rules.md` 부록 A.2·A.4). |
| D-AUTH-12 | 권한 표현 | 제안 | 세션 principal `LoginUser`(roles, modules). Spring 권한 `ROLE_{역할}`, `MODULE_{SYS_CD}`. 업무 API는 이 권한으로 서버 검사한다. 모듈 권한이 없어도 로그인은 된다(Q-133). |
| D-AUTH-13 | 로컬 시드 비밀번호 | 제안 | data/V2(2026-12-19 재정렬 후 data/V1) 자리표시 해시는 local 프로필에서 환경 변수 `MIWORKS_AUTH_DEV_INIT_PASSWORD`가 있으면 그 값의 해시로 바꾼다(`pw_init_yn='Y'` 유지). 값은 저장소에 두지 않는다. 환경별 SQL 분기 대신 앱 코드로 처리. |
| D-AUTH-14 | 클라이언트 IP | 미확정 | remoteAddr만 사용. 네이버 클라우드 LB 구성 확정 후 X-Forwarded-For 처리. |
| D-AUTH-15 | 일시 기준 | 확정 · 코드 전환 완료(2026-12-18) | `last_login_dt`, `pw_chg_dt`, `lock_dt`, `upd_dt`, 감사 `reg_dt`는 **KST(Asia/Seoul)** 기준으로 저장한다(D-INQ-9와 같은 기준). 기존 UTC 코드·설정은 2026-12-18 KST로 전환했다(`db-naming-rules.md` 부록 A.5). 감사 `log_dt`는 없앤다(D-AUTH-11). |
| D-AUTH-16 | Flyway 위치 | 제안 | 새 마이그레이션은 `db/migration/table/`에 둔다(`docs/db-migration.md`). 폴더별 넘버링 전환 후 번호 table/V9. |
| D-AUTH-17 | ID·비밀번호 찾기 발송 수단 | 확정(사용자, 2026-12-19) | 문자(SMS). 수단은 네이버 클라우드 SENS. 앱은 `SmsSender` 인터페이스로만 보내고, SENS 구현은 발신번호 등록 후 붙인다(`miworks.sms.provider`). 그 전 기본값 `none`은 실제로 보내지 않고 "보냈다는 사실"만 로그에 남긴다. 번호·본문은 로그에 남기지 않는다. 요구사항의 "재설정 메일"(REQ-CM-006)은 문자로 바꿨다. 관리자 초기 비밀번호 메일(REQ-GW-005)은 그대로 |
| D-AUTH-18 | 사번·휴대전화 위치 | 확정(사용자, 2026-12-19) | 사원 테이블이 없어 table/V1로 `tb_cm_user_m`에 `emp_no`(사번, 비어 있지 않으면 UNIQUE), `mobile_tel`(숫자만)을 추가. 사원관리 슬라이스에서 사원 테이블이 생기면 이전 여부를 다시 정한다 |
| D-AUTH-19 | 발송 대상 | 확정(사용자, 2026-12-19) | 사원 정보에 **등록된 휴대전화로만** 보낸다. 사용자가 입력한 번호로는 보내지 않는다(본인 확인 불가). 등록 번호가 없으면 보내지 않고 화면은 관리자 문의를 안내한다(비밀번호 찾기 화면 의도 문서의 휴대전화 입력 단계는 뺀다) |
| D-AUTH-20 | 임시 비밀번호 | 확정(사용자, 2026-12-19) | 기존 비밀번호는 바꾸지 않고 `temp_password_hash`·`temp_password_expire_dt`에 따로 저장(30분 유효, 정책을 만족하는 10자). 임시 비밀번호로 로그인하면 잠금 해제 + `pw_init_yn='Y'`(변경 강제), 변경 화면용으로 만료를 30분 다시 늘린다. 변경 시 현재 비밀번호 칸에 임시 비밀번호를 받고, 직전 비밀번호는 기존 비밀번호로 남긴다. 임시 비밀번호는 새 비밀번호로 쓸 수 없다. 기존 비밀번호로 로그인하거나 변경하면 임시 비밀번호를 지운다. 감사 `LOGIN`(action_desc `TEMP_PASSWORD`) |
| D-AUTH-21 | 찾기 응답·요청 제한 | 확정(사용자, 2026-12-19) | 일치·휴대전화 등록·사용중지·제한 초과와 상관없이 같은 `204`(D-AUTH-9와 같은 원칙). 같은 계정에 하루(KST) 5회까지(ID·비밀번호 각각, 감사 로그 성공 건수로 센다). 감사 `PW_RESET`·`ID_FIND`, 실패 사유 `UNKNOWN_ID`·`NO_MOBILE`·`DISABLED`·`DAILY_LIMIT`·`NO_MATCH_*`(없는 ID는 입력값을 남기지 않음). CSRF는 필요. 문자 발송 실패는 500, 임시 비밀번호는 저장하지 않는다. 응답 시간 차이(발송 여부)는 사용자 20명 규모라 따로 맞추지 않는다 |

### 범위 밖(이번에 하지 않음)
- 관리자 잠금 해제·관리자 초기 비밀번호 발급 메일(사원관리 슬라이스, 메일 호스팅 미확정). 본인 해제는 비밀번호 찾기(D-AUTH-20)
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

## 2026-12-18 API 공통 규약·업무 권한·공통코드 API

기준 문서: [`api-guide.md`](api-guide.md). 의도: [`intent/common-backend-rules.md`](intent/common-backend-rules.md). 기준 구현: 공통코드 관리 API(`docs/api/office-code.openapi.yaml`).

| # | 항목 | 상태 | 내용 |
|---|---|---|---|
| D-API-1 | 오류 응답 | 제안 | 모든 앱·모든 오류가 `{code, message, fieldErrors}`(세 필드 항상, `fieldErrors` 없으면 `[]`). 코드 목록은 `common` `ErrorCode` 한 곳. 예외는 `ApiException` 하나, 응답은 앱별 전역 핸들러. 로그인 `remainingAttempts`는 없애고 `message`에 넣었다(D-AUTH-9 동작은 같음). |
| D-API-2 | JSON 이름·여부 값 | 확정(사용자, 2026-12-18) | 필드 이름은 DB 컬럼 camelCase, 여부는 `"Y"`/`"N"` 문자열 + 이름 끝 `Yn`. 로그인 응답 `passwordChangeRequired`·`passwordExpired` → `pwInitYn`·`pwExpiredYn`, `seq` 제거. |
| D-API-3 | 업무 API 권한 | 확정(사용자, 2026-12-18) | 메뉴 CRUD 권한표(`tb_cm_role_menu_s`) + 모듈 권한(`tb_cm_user_module_s`, 메뉴 `sys_cd`)으로 **매 요청** 서버 검사(세션 캐시 없음). API 메서드마다 `@MenuAuth(menu, action)`·`@LoginOnly`·`@PublicApi` 중 하나 필수, 없으면 403 + 빌드 테스트 실패. 화면용 `GET /api/auth/menus`. D-AUTH-12의 `ROLE_`/`MODULE_` 권한은 참고용으로 남는다. 데이터 범위(부서 등)는 미확정. |
| D-API-4 | 목록 | 제안 | 독립 목록 `PageResponse {items, page, size, totalCount, totalPages}`, page 1부터, size 기본 20·최대 100, `sort=필드,asc|desc` 한 개(허용 목록) + 기본 정렬. 마스터 종속 상세·선택 상자는 `ListResponse {items}`. 최상위 배열 금지. 검색어 LIKE는 `%`·`_`를 글자로 찾는다. |
| D-API-5 | URL·메서드 | 제안 | `/api/{복수 kebab 자원}/{업무키}`. 등록 POST 201, 수정 PUT(편집 필드 전부), DELETE·PATCH 미사용(사용 중지 = `useYn` 수정). 상태 전이 행위 URL은 해당 슬라이스에서 정한다(미확정). |
| D-API-6 | 일시 JSON | 제안 | 응답 `yyyy-MM-ddTHH:mm:ss+09:00`, 요청은 오프셋 포함 ISO만. 일자 `yyyy-MM-dd`. |
| D-API-7 | JVM timezone | 확정(수정) | UTC JVM(리눅스 컨테이너 등)에서 `hibernate.jdbc.time_zone: Asia/Seoul` 때문에 JPA로 저장한 일시가 +9시간 어긋나는 문제를 확인했다(메인 PC는 JVM이 KST라 드러나지 않음). `common` `KstTimeZoneEnvironmentPostProcessor`가 앱 시작(테스트 포함) 때 JVM 기본 timezone을 Asia/Seoul로 고정한다(db-naming-rules §2.7 b). 기존 DB 값 보정은 운영 DB가 없어 필요 없다. |
| D-API-8 | 계층 | 제안 | 엔티티·리포지토리·서비스는 테이블 접두 모듈(`cm`→common, `gw`→groupware, `erp`→erp), 컨트롤러·DTO는 앱. `BaseEntity`(seq·use_yn·reg_*·upd_*)를 JPA Auditing으로 채운다. 이관 대상: `auth.CmUser`, `HpInquiry`(D-INQ-10). |
| D-API-9 | 감사 로그 | 제안 | 업무 데이터 등록·수정은 같은 트랜잭션에서 `CREATE`/`UPDATE` 기록. `target_tp` = 테이블명(`tb_` 제외) 대문자(`CM_CODE_M`), `target_key` = 업무 키(복합 `:`), `changed_cols` = 바뀐 컬럼 이름, `menu_cd` = 요청의 `@MenuAuth`. 로그인 계열 `target_tp`도 `USER` → `CM_USER_M`. |
| D-API-10 | 공통코드 시드 | 제안 | (2026-12-19 재정렬 후 data/V3·data/V4) data/V5: `YN_CD`(Y/N), `SYS_CD`(CM/GW/ERP/HP), `NUMBERING_TP`(INQ만 — EMP·ASSET·QUOTE는 해당 슬라이스에서). data/V6: 메뉴 `CM_CODE`(/cm/codes) + `ADMIN` 조회·등록·수정 + 시드 `admin`에 CM 모듈. |
| D-API-11 | 동시 수정 | 미확정 | 낙관적 잠금(버전·upd_dt 비교)은 하지 않았다. 필요해지면 규칙으로 추가한다. |

## 2026-12-18 ERP 추가 요구사항 (고객 추가 요청 12건과 답변)

근거: GoldTree 지시·답변(2026-12-18), 요구사항 정의서 v1.0 `docs/requirements.md` REQ-ERP-011·012·017·020~022·057~064·073. 데이터 반영: `backup/data-model.md`(보관, 업무 규칙은 요구사항 정의서 부록 B) §6 머리 블록, §6.14, §6.15.

| # | 항목 | 상태 | 내용 |
|---|---|---|---|
| D-ERP-1 | 사업 이름 | 확정 | 사업명 대신 **브랜드**를 입력·표기한다. 목록(코드) 관리인지 자유 입력인지는 미확정. |
| D-ERP-2 | 사업 기간 | 확정 | **킥오프 일자**(필수)와 **마감일자**(나중에 입력, 언제든 수정). 마감일자 수정 권한·이력은 미확정. |
| D-ERP-3 | 프로젝트 기간 검사 | 보류 | 프로젝트 기간을 사업 기간 안으로 묶는 검사를 보류한다. 재개 여부·기준은 미확정. |
| D-ERP-4 | 프로젝트 분류 | 확정 | 2단계: 국내(VMD·건축) / 해외(VMD·전시). 일반/건축 기준 기능은 **일반 = 국내-VMD·해외-VMD·해외-전시, 건축 = 국내-건축**으로 대응한다. 번호의 분류 2자리 배분·코드 값은 설계 때 확정(미확정). |
| D-ERP-5 | 목록 | 확정 | 사업 목록 검색: 킥오프 기간·거래처·브랜드·진행 상태·검색어("진행 상태" 대상·검색어 필드는 미확정). 프로젝트 목록에 매출·예상 이익 열을 두지 않는다. |
| D-ERP-6 | 라인 작성 권한 | 확정 | 담당자는 매입 라인만, 매출 라인은 팀장급 이상. 서버에서 검사한다. |
| D-ERP-7 | 전표번호 | 확정 | 관리팀만 입력·수정한다. 서버에서 검사한다. |
| D-ERP-8 | 부가세 총합 표시 | 확정 | 견적 화면에서 매출·매입 부가세 총합을 표시하지 않는다(원문 "삡니다"를 "뺍니다"로 읽음). 라인별 부가세 칸 유지는 미확정. |
| D-ERP-9 | 마진·PDF | 확정(방향) | 최종 확정 견적에 마진을 적용하고 PDF로 생성·출력한다. "최종 확정" 시점·입력 방식·입력자는 미확정. |
| D-ERP-10 | 프로젝트 엑셀 업로드 | 확정(기능) | 사전 협의 양식으로 프로젝트 견적 라인을 일괄 반영. 양식·교체/추가 방식은 미확정. |
| D-ERP-11 | 통합 견적 | 확정(방식) | 같은 고객사의 **검수완료 견적을 묶어 새 견적**을 만든다(월 단위 견적 대비). 새 견적도 검수·마진·PDF를 거친다. 프로젝트 : 견적 1 : 1은 유지. 번호·중복 통합·검수 단계는 미확정. **원 견적 조건은 D-ERP-18로 바뀜(2026-12-19).** |
| D-ERP-12 | 사업일자 집계 | 확정 | 기준일 = 마감일자가 있으면 마감일자, 없으면 킥오프 일자. 금액은 마감일자 기간에 전액, **마감일자 없는 사업은 금액 집계에서 제외**. 기존 "기간 겹침" 규칙(Q-39)을 대신한다. |

### 범위 밖(이번에 하지 않음)
- 기획서 원본 수정, WBS·견적의 공수·금액 재산정(사용자 확인 대기)
## 2026-12-19 견적 설계 (테이블·API 초안 보완)

근거: GoldTree 답변(2026-12-19, 보완 목록 D-1~D-8), Claude Doc「견적 테이블·API 초안 보완 목록」. 반영: table/V10·data/V7, `docs/api/office-quote.openapi.yaml` 0.2.0-draft, `db-naming-rules.md` v1.2, `api-guide.md` v1.1.

| # | 항목 | 상태 | 내용 |
|---|---|---|---|
| D-ERP-13 | 마진 금액 | 확정 | 마진 금액은 **별도 컬럼**(`tb_erp_quote_m.margin_amt`)으로 관리한다. 매출 라인은 마진으로 바꾸지 않는다. 이전 초안의 `offer_amt`(마진 적용 결과 금액)는 두지 않는다(원가 + 마진 금액으로 구함). 원 단위 절삭·직접 수정 허용은 미확정. |
| D-ERP-14 | 팀장·담당자 | 확정 | 사업을 등록한 사람이 그 사업의 **팀장**(`tb_erp_business_m.leader_id`)이 된다. 팀장이 프로젝트를 등록할 때 **담당자**(`tb_erp_project_m.charge_id`)를 지정한다. 프로젝트에 팀장 컬럼을 따로 두지 않는다. 팀장·일반사원 판단은 역할(`LEADER`, `EMP` 등)로 한다. |
| D-ERP-15 | 마진 이력 | 확정 | 마진율·마진 금액이 바뀔 때마다 값까지 이력(`tb_erp_quote_margin_h`)에 남긴다. 입력 시점·입력자는 미확정. |
| D-ERP-16 | 세금신고 분류 | 확정 | 1단계 국내/해외, 2단계 VMD/건축/전시. 프로젝트 분류 2단계 값을 `VMD`·`ARCH`·`EXHIB`로 바꾸고(허용 조합은 D-ERP-4대로 서버 검사), 검수완료 때 견적의 `tax_cls1_tp`·`tax_cls2_tp`에 복사한다(읽은 방식: 세금신고 분류는 프로젝트 분류와 같은 2단계 값). |
| D-ERP-17 | 프로젝트 견적 생성·매출 가림 | 확정 | 팀장이 프로젝트를 만들 때 견적을 함께 만들고, 그때 매출 라인을 넣을 수 있다. 매출 라인은 담당자가 **일반사원 등급**이면 볼 수 없다. 서버가 응답에서 뺀다(읽은 방식: 역할 `LEADER`·`MGMT`·`MGR`·`ADMIN`이 없는 사용자 모두). `POST /api/quotes`는 통합 견적 전용. |
| D-ERP-18 | 통합 견적 조건 | 확정 | 원 견적 **2건 이상**, 모두 **담당완료(팀장 확인 요청) 이후** 상태, 같은 고객사. D-ERP-11의 "검수완료 견적" 조건을 대신한다. 통합 견적의 시작 상태·번호·중복 통합은 미확정. |
| D-ERP-19 | 프로젝트 새 견적 | 확정 | 견적을 사용 중지(`use_yn = N`)하면 그 프로젝트에 새 견적을 만들 수 있다. 사용 중인 견적은 프로젝트당 하나(부분 UNIQUE). |
| D-ERP-20 | 마이그레이션 수정 방식 | 확정 | 로컬 DB를 `scripts/dev-down.cmd -ResetD`로 초기화했으므로 PR 전 table/V10·data/V7을 직접 고친다(새 버전 없음). |
| D-ERP-21 | 상태 전이 API | 제안 | `POST /api/{자원}/{키}/{행위}`(동사 kebab-case), 상태 충돌은 409 `INVALID_STATE`. api-guide 2장·4장과 `ErrorCode`에 반영, PR 검수에서 확정. |
| D-ERP-22 | 상태 코드 이름 | 확정 | 견적 상태 보완요청을 `SUPPL` → `SUPPL_REQ`로 바꾼다(보완요청 유형 `SUPPL_TP.SUPPL`과 혼동 방지). |

## 2026-12-19 Flyway 정리·COMMENT 규칙

근거: GoldTree 지시(2026-12-19): 테이블·컬럼 한글 COMMENT 필수, 새 버전 대신 기존 SQL 수정, 통합 가능한 파일 통합·번호 맞춤(B안), 규칙 문장 변경(추천안 승인). 반영: `docs/db-migration.md` v1.1, `CLAUDE.md` 작업 원칙 4.

| # | 항목 | 상태 | 내용 |
|---|---|---|---|
| D-MIG-1 | 적용된 파일 규칙 | 확정 | 운영·공유 DB가 생기기 전에는 기존 Flyway 파일을 고치고 로컬 DB를 초기화한다. 생긴 뒤에는 적용된 파일을 고치지 않고 새 버전만 추가한다. D-NAME-10·D-ERP-20처럼 매번 예외로 두지 않고 이 규칙 하나로 정한다. |
| D-MIG-2 | 통합·번호 재정렬 | 확정 | 폴더마다 빈 번호 없이 다시 매긴다(B안, table/data 번호를 업무별로 맞추지 않음). 결과 table V1~V8, data V1~V5. 빈 기준선 삭제, 사용자 테이블 ALTER(옛 table/V9, ID·비밀번호 찾기 V11)는 table/V1 CREATE에, 테스트 비밀번호(옛 data/V4)는 data/V1에 합침. 대응표는 `db-migration.md`. |
| D-MIG-3 | 한글 COMMENT 필수 | 확정 | 테이블과 모든 컬럼(기본 컬럼 포함)에 한글 COMMENT를 단다. 누락은 `office-app` `TableCommentMigrationTest`가 잡는다(Flyway 이력 테이블 제외). |

## 2026-12-19 홈페이지 문의 첨부

근거: `docs/intent/homepage-attachment.md`(검토안 → GoldTree 결정 2026-12-19: 구현까지, 나머지는 추천안). 요구사항 REQ-HP-020.

| # | 항목 | 상태 | 내용 |
|---|---|---|---|
| D-FILE-1 | 업로드 방식 | 확정 | 같은 `POST /api/public/inquiries`가 첨부 있으면 `multipart/form-data`(part `inquiry`=JSON, part `files`=파일)를 받는다. 첨부 없는 JSON 요청도 그대로 받는다. 임시 업로드 API·사전 서명 URL은 두지 않는다. 순서: 횟수 제한 → 허니팟(파일도 저장 안 함) → 입력·첨부 검증 → 저장소 쓰기 → DB 한 트랜잭션. DB가 실패하면 쓴 파일을 지운다. |
| D-FILE-2 | 개수·크기 | 확정 | 최대 3개, 합계 20MB(`miworks.inquiry.attachment.*`). 서버 multipart 상한은 파일 20MB·요청 21MB, 넘으면 413 `PAYLOAD_TOO_LARGE`. 앞단 Nginx·로드밸런서도 같은 상한으로 맞춘다(운영 구성 때). |
| D-FILE-3 | 허용 형식 | 확정 | pdf, jpg, jpeg, png, doc, docx, xls, xlsx, ppt, pptx, hwp, hwpx. zip 등 압축·실행파일·svg·html은 받지 않는다. 확장자 + 파일 시그니처를 함께 확인한다(pdf·jpeg·png 매직 바이트, doc·xls·ppt·hwp는 OLE2, docx·xlsx·pptx는 zip 안 `[Content_Types].xml`, hwpx는 zip 안 `mimetype`). 라이브러리(Tika)는 쓰지 않고 `common` `AttachmentType`에 둔다. |
| D-FILE-4 | 바이러스 검사 | 확정 | 1차는 하지 않는다. 대신 형식 검사, 저장 이름 UUID, 다운로드는 `Content-Disposition: attachment`·`nosniff`로만 내린다(다운로드 API는 문의함 슬라이스). 필요해지면 ClamAV를 붙인다. |
| D-FILE-5 | 테이블 | 확정 | 공통 `tb_cm_file_m`(파일 메타) + 업무별 연결 `_s`(이번 `tb_hp_inquiry_file_s`). table/V9. 원래 파일명은 개인정보 파기 대상(`file_nm` NULL 허용). MIME은 저장하지 않고 확장자로 정한다. |
| D-FILE-6 | 저장소 | 제안 | `common` `FileStorage` 인터페이스, 지금 구현은 로컬 디스크(`miworks.file.local-root`, 환경 변수 `MIWORKS_FILE_ROOT`, 기본 `data/files`). 경로 `hp/inquiry/yyyy/MM/{file_key}`. 운영 Object Storage(S3 호환) 구현은 저장소 계약(C-4) 뒤에 추가한다. 운영에서 로컬 디스크를 쓰면 컨테이너 밖 볼륨이어야 한다. |

### 범위 밖(이번에 하지 않음)
- 그룹웨어 문의함의 첨부 목록·다운로드 API(권한 검사, 감사 로그)
- 개인정보 파기 배치에서 첨부 실제 삭제(`del_yn`, `file_nm` NULL)
- 고아 파일 정리 배치(DB 저장 실패 후 삭제까지 실패한 경우)
- Object Storage 구현, 바이러스 검사, 미리보기·썸네일
- 담당자 알림 메일의 첨부 표시(D-INQ-7)

## 2026-12-19 명명규칙 비준수 정리 (API 필드·`_no` 정의)

근거: GoldTree 답변(2026-12-19, 점검 결과 1번·2번 추천안, 3번 수정). 점검 범위(점검 당시 번호): table/V1~V10, data/V1~V7, `docs/api/*.openapi.yaml`. DB 컬럼은 모두 규칙에 맞았다.

| # | 항목 | 상태 | 내용 |
|---|---|---|---|
| D-NAME-11 | 문의 API 필드 | 확정 | `homepage-inquiry.openapi.yaml` 0.3.0: 요청 `inquiryDesc` → `inquiryCont`(컬럼 `inquiry_cont`), 응답 `receivedAt` → `regDt`(컬럼 `reg_dt`). 길이 제한을 DB 컬럼과 같게(api-guide 12장): `email` 254, `budgetDesc`·`hopeDesc` 1000, `inquiryCont` 4000. homepage-web은 아직 이 API를 부르지 않아 화면 영향 없음. API 계약 담당(Cursor) 검수 필요 |
| D-NAME-12 | `_no` 정의 | 확정 | `_no`는 우리가 채번한 번호에 더해 **외부 기관이 발급한 등록번호**(사업자등록번호 등)도 쓴다. `tb_erp_customer_m.biz_reg_no`는 그대로 둔다(마이그레이션 없음). 전화번호는 등록번호가 아니라 계속 `_tel` |
| D-NAME-13 | 배열 필드 이름 | 확정 | 같은 컬럼 값의 목록은 **원소 컬럼 camelCase 복수형**(api-guide 3장 v1.3). `LoginUser.roles`·`modules` → `roleCds`·`moduleCds`(`office-auth.openapi.yaml` 0.5.0, 백엔드·office-web 함께). `originQuoteNos`는 이미 맞음. 세션 객체 `LoginUser` serialVersionUID 3으로 올림(기존 세션은 다시 로그인) |

## 2026-12-19 거래처·브랜드 관리 설계 (P1-12)

설계: `docs/customer-table-design.md` · 의도: `docs/intent/customer-management.md`. 구현(V8 수정·API) 전 설계 확정.

| # | 항목 | 상태 | 내용 |
|---|---|---|---|
| D-ERP-23 | 담당자 | 확정 | 거래처 담당자는 `tb_erp_customer_contact_s`(1:N). 등록 때 1명, 이후 추가·수정·사용중지. 마스터 `contact_nm`·`contact_tel`은 옮기고 삭제 |
| D-ERP-24 | 거래처 코드 | 확정 | 서버 자동 발급. 구분+연도 2자리+순번 3자리(`B26001` 사업자, `P26001` 개인), 해마다 1부터. 공통 채번 `numbering_tp='CUSTOMER'`, `sub_tp`=B/P |
| D-ERP-25 | 대표 이메일 | 확정 | 거래처에 `email`(세금계산서 발행용). 담당자 이메일은 담당자 테이블에 따로 |
| D-ERP-26 | 사업자 검증 | 확정 | 시안의 "진위 확인"을 **"검증"**으로. 국세청 사업자등록정보 진위확인·상태조회 공개 API(공공데이터포털, 홈택스 연동 아님). 개업일자 `open_date`, 결과 `biz_valid_yn`·`biz_sts`·`biz_verify_dt` 추가. 검증 필수 여부 미확정(제안: 필수 아님) |
| D-ERP-27 | 브랜드 | 확정 | A안: 거래처 상세 화면의 브랜드 탭(별도 메뉴 없음). `tb_erp_brand_m`, 코드 `BR`+연도+순번(`BR26001`). 수주사업은 `brand_nm` 자유 입력 대신 `brand_cd`로 브랜드를 고른다(REQ-ERP-011 브랜드 목록 관리로 닫음) |
| D-ERP-28 | 홈페이지 파트너 | 확정 | 홈페이지 파트너사에는 브랜드가 아니라 **거래처**가 나온다. 거래처명을 그대로 쓰고 홈페이지 표시명은 따로 두지 않는다. 노출 여부·순서·로고 대체 텍스트·영문명(`customer_en_nm`)은 거래처 컬럼, 분류는 `tb_erp_customer_partner_s`(복수 선택), 로고는 `tb_erp_customer_file_s`. 사업자 거래처만 노출. 공개 API(`homepage-app`)도 P1-12 범위 (D-HP-2 구체화) |
| D-ERP-29 | 파트너 분류 | 확정 | 공통코드 `PARTNER_TP`: `COSM` 코스메틱·뷰티, `IT` IT·전자, `FASH` 패션, `ETC` 기타. 영문판 표기는 Beauty & Cosmetics · Tech & Electronics · Fashion · Lifestyle & Culture(화면 문구) |
| D-ERP-30 | 개인 거래처 | 보류 | 주민등록번호 저장·가림·암호화는 다시 검토. 이번 설계에 컬럼 없음 |
