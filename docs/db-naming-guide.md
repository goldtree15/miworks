# DB 명명규칙 가이드 (공동작업자·유지보수 담당자용)

버전: **v1.2** · 확정: 2026-12-18 · 내용 추가·변경 시 버전업(v1.1 …)

상태: **확정, 2026-12-18**. 엠아이웍스 홈페이지·그룹웨어·ERP가 같이 쓰는 PostgreSQL 스키마의 이름·타입 규칙이다.
테이블·컬럼·인덱스를 새로 만들거나 고칠 때, 그리고 스키마 PR을 리뷰할 때 이 문서를 기준으로 한다.

> **현행 스키마 상태**: 이 문서를 올린 시점의 `develop` Flyway SQL은 아직 이 규칙으로 전환하기 전이다(예: `CHAR(10)` 코드, `inquiry_st`, UTC 저장). 전환 작업이 진행 중이며, 끝나면 SQL·엔티티가 이 문서와 같아진다.

## 목차

1. 핵심 원칙
2. 빠른 참조표 — 테이블명
3. 빠른 참조표 — 컬럼 접미
4. 무접미 컬럼 도메인 표
5. 기본 컬럼과 논리삭제
6. 단어 사전 (허용어·금지어)
7. 공통코드 그룹 규칙
8. 인덱스·제약 이름
9. 공통 채번 테이블 사용법
10. 감사 로그 규칙
11. 시간 기준 (KST)
12. 개인정보·비밀값
13. 헷갈리기 쉬운 것 Q&A
14. 좋은 예 / 나쁜 예
15. 스키마 PR 리뷰 점검표
16. 새 단어·도메인·코드 그룹 추가 절차
17. 결정 이력 요약

---

## 1. 핵심 원칙

1. **예외 없음.** 규칙에 예외를 두지 않는다. 규칙으로 표현하기 어려우면 예외를 만들지 말고 규칙을 고친다. 새 규칙·설계는 유지보수 난이도가 올라가지 않게 정한다.
2. **문자열은 `VARCHAR`.** `CHAR`·`TEXT`는 쓰지 않는다. 고정 값은 `VARCHAR(n)` + `CHECK`로 막는다.
3. **시간은 KST.** 모든 일자·일시는 Asia/Seoul 기준이다. `TIMESTAMP`(without time zone)에 KST 벽시계 시각을 저장한다.
4. **접미는 이름 맨 끝.** 컬럼 이름의 마지막 구간이 도메인(타입·길이)을 정한다. 수식어(언어 등)는 접미 앞에 둔다.
5. **물리 삭제 대신 논리삭제.** `use_yn = 'N'`으로 중지한다(이력 `_h` 테이블 제외).

---

## 2. 빠른 참조표 — 테이블명

```text
tb_{시스템}_{정보}_{성격}      (소문자, 단수)
```

| 구간 | 값 | 의미 |
|------|----|------|
| 시스템 | `cm` · `hp` · `gw` · `erp` | 공통 · 홈페이지 · 그룹웨어 · ERP (공통코드 `SYS_CD`와 대응) |
| 정보 | 단어 사전(6장)의 영문 단수 명사. 복합은 `_`로 연결 | 테이블이 담는 업무 정보. 예 `user_role`, `quote_line` |
| 성격 | `m` · `d` · `h` · `s` | 아래 표 |

| 성격 | 이름 | 쓰는 때 | 예 |
|------|------|---------|----|
| `_m` | 마스터 | 독립 식별 가능한 주체·기준 데이터. 헤더-라인 구조의 **헤더** | `tb_cm_user_m`, `tb_erp_quote_m` |
| `_d` | 상세 | 한 마스터에만 종속된 행. 헤더-라인 구조의 **라인** | `tb_cm_code_d`, `tb_erp_quote_line_d` |
| `_h` | 이력 | 추가만(append) 하는 변경·감사 기록 | `tb_cm_audit_h` |
| `_s` | 서브 | 두 마스터를 잇는 연결·할당(N:M), 부가 속성 | `tb_cm_user_role_s`, `tb_cm_role_menu_s` |

성격 접미는 이 4개만 쓴다. 채번용 테이블을 업무마다 만들지 않는다(9장).

---

## 3. 빠른 참조표 — 컬럼 접미

| 접미 | 의미 | 타입 | 예 | 쓰지 말 것 |
|------|------|------|----|-----------|
| `_cd` | 코드 — 대상을 가리키거나 FK | `VARCHAR(20)` | `dept_cd`, `role_cd`, `menu_cd`, `sys_cd` | 유형 분류에 `_cd` |
| `_tp` | 유형 — 행을 종류로 나눔 | `VARCHAR(20)` | `inquiry_tp`, `lang_tp`, `target_tp` | `_type`, `_type_cd` |
| `_sts` | 상태 — 처리 흐름의 현재 단계 | `VARCHAR(20)` | `quote_sts`, `inquiry_sts` | `_st`, `_stat`(스타일·통계와 혼동) |
| `_yn` | 여부 | `VARCHAR(1)` + `CHECK IN ('Y','N')` | `use_yn`, `lock_yn` | `CHAR(1)`, 상태를 `_yn`으로 |
| `_nm` | 명칭(이름) | `VARCHAR(50/100/200)` | `code_nm`(50), `user_nm`(100), `menu_nm`(200) | 건수에 `_nm` |
| `_desc` | 부가 설명·사유 | `VARCHAR(1000)` | `code_desc`, `grant_desc`, `action_desc` | `rmk`, `remark`, `_reason`, 단독 `desc`, 정렬 방향 |
| `_cont` | 긴 본문(1000자 초과 가능) | `VARCHAR(4000)` | `inquiry_cont` | `TEXT`, 짧은 설명에 `_cont` |
| `_id` | **로그인 아이디 전용** | `VARCHAR(20)` | `login_id`, `reg_id`, `grant_id` | 일반 키에 `_id` |
| `_key` | 업무·대상 키(로그인 아이디 아님) | `VARCHAR(50)` | `target_key`, `file_key` | `_id` |
| `_no` | 채번 번호·외부 발급 등록번호 문자열 | `VARCHAR(20)` | `inquiry_no`, `quote_no`, `emp_no`, `biz_reg_no`(사업자등록번호) | 전화번호에 `_no` |
| `_seq` | 다른 테이블의 PK `seq` 참조 | `BIGINT` | `gw_post_seq` | 업무 키가 있는 테이블 참조에 `_seq` |
| `_dt` | 일시(날짜+시각) | `TIMESTAMP` | `reg_dt`, `consent_dt` | `DATE` 컬럼에 `_dt`, `TIMESTAMPTZ` |
| `_date` | 일자 | `DATE` | `start_date`, `expire_date` | `_dt` |
| `_amt` | 금액(원) | `NUMERIC(18,2)` | `supply_amt`, `vat_amt` | |
| `_qty` | 수량 | `NUMERIC(18,4)` | `item_qty` | |
| `_cnt` | 건수·횟수 | `INTEGER`, 기본 0 | `login_fail_cnt`, `row_cnt` | 내용 저장 |
| `_ord` | 정렬·표시 순서 | `INTEGER`, 기본 0 | `sort_ord` | 주문·수주 뜻의 `order`/`ord` |
| `_rt` | 비율 | `NUMERIC(9,4)` | `build_sales_rt` | `%` 문자 저장. 범위(0~1/0~100)는 주석에 필수 |

- `_cd`·`_tp`·`_sts`는 모두 같은 코드 도메인(`VARCHAR(20)`)이다. 컬럼 길이는 20자지만 **코드 값은 10자 이내로 짧게** 짓는다.
- 정수는 `INTEGER`(= `INT`). PK는 `BIGINT GENERATED ALWAYS AS IDENTITY`.
- 수식어 위치: `work_en_nm`(○) / `work_nm_en`(×), `summary_en_desc`(○) / `summary_desc_en`(×).

---

## 4. 무접미 컬럼 도메인 표

위 접미로 표현할 수 없는 문자열 컬럼은 **이 표에 먼저 등록한 이름만** 쓴다. 같은 뜻은 같은 끝말을 쓴다(경로 `_uri`, 사유 `_desc`, 전화번호 `_tel`).

| 도메인 | 이름(끝말) | 타입 | 근거 |
|--------|-----------|------|------|
| `EMAIL` | `email` | `VARCHAR(254)` | 이메일 주소 최대 길이로 통용되는 값 |
| `TEL` | `*_tel` | `VARCHAR(20)` | 국제 번호 최대 15자리 + 여유. 숫자만 저장, 형식은 화면에서. 예 `contact_tel`, `mobile_tel`, `rep_tel`, `ext_tel` |
| `URI` | `*_uri` | `VARCHAR(300)` | 앱 내부 경로·요청 경로. 예 `menu_uri`, `req_uri` |
| `IP` | `ip_addr` | `VARCHAR(45)` | IPv6 문자열 최대 길이 |
| `UA` | `user_agent` | `VARCHAR(300)` | 넘으면 앱에서 잘라 저장 |
| `HASH` | `*_hash` | `VARCHAR(255)` | bcrypt·argon2id + 알고리즘 접두어 여유 |
| `VER` | `*_ver` | `VARCHAR(20)` | 문구·정책 버전(예 `2026-12-v1`) |
| `COLS` | `changed_cols` | `VARCHAR(500)` | 변경 컬럼 이름 목록(값 아님) |
| `ADDR` | `base_addr` · `detail_addr` | `VARCHAR(200)` | 주소1(일반 주소 전체)·주소2(세부 주소). `ip_addr`와 다른 도메인이라 이 두 이름만 등록 |

---

## 5. 기본 컬럼과 논리삭제

모든 업무 테이블(`_m`·`_d`·`_s`)에 둔다.

| 컬럼 | 타입 | NULL | 설명 |
|------|------|------|------|
| `seq` | `BIGINT GENERATED ALWAYS AS IDENTITY` | NOT NULL | PK |
| `use_yn` | `VARCHAR(1)` 기본 `'Y'` + CHECK | NOT NULL | 논리삭제·사용 중지 |
| `reg_id` | `VARCHAR(20)` | NOT NULL | 등록자 `login_id` |
| `reg_dt` | `TIMESTAMP` 기본 `CURRENT_TIMESTAMP` | NOT NULL | 등록 일시(KST) |
| `upd_id` | `VARCHAR(20)` | NOT NULL | 수정자. 등록 시 `reg_id`와 같음 |
| `upd_dt` | `TIMESTAMP` 기본 `CURRENT_TIMESTAMP` | NOT NULL | 수정 일시(KST) |

- **이력(`_h`) 테이블**은 추가만 하므로 `use_yn`·`upd_id`·`upd_dt`를 두지 않는다(`seq`·`reg_id`·`reg_dt`만). 특정 테이블의 예외가 아니라 성격 `_h`의 규칙이다.
- 단독 컬럼명 `seq`는 자기 테이블 PK 전용이다.

---

## 6. 단어 사전 (허용어·금지어)

테이블 이름의 정보 구간은 사전 단어만 쓴다. 줄임말을 팀마다 만들지 않는다. `sales`만 복수형이고 나머지는 단수다.

| 허용 단어 | 영역 | 뜻 | 쓰지 말 것 |
|-----------|------|----|-----------|
| `user` | 공통 | 사용자(로그인) | `usr`, `member`, `emp` |
| `code` | 공통 | 공통코드 | `cd`, `cmm_cd` |
| `menu` | 공통 | 메뉴 | `mn`, `menus` |
| `role` | 공통 | 역할 | `auth_grp`, `grade` |
| `audit` | 공통 | 감사로그 | `log`(단독), `hist` |
| `module` | 공통 | 모듈 사용권한 | `mod` |
| `numbering` | 공통 | 채번(업무 번호 발급) | `seq`, `no_seq`, `numb` |
| `file` | 공통·ERP | 첨부·파일 메타 | `attach`, `atch` |
| `inquiry` | HP | 문의 접수 | `inq`, `contact`, `qna` |
| `quote` | ERP | 견적 | `est`, `estimate` |
| `item` | ERP | 항목(매입·매출 코드) | `itm`, `goods` |
| `customer` | ERP | 거래처 | `cust`, `client`, `vendor` |
| `business` | ERP | 수주사업 | `biz`, `order` |
| `project` | ERP | 프로젝트 | `proj` |
| `sales` | ERP | 매출 내역 | `sale` |
| `purchase` | ERP | 매입 내역 | `purc`, `buy` |
| `merge` | ERP | 통합(견적 묶음, `quote_merge`) | `integ`, `combine`, `bundle` |
| `margin` | ERP | 마진(견적 마진 이력, `quote_margin`) | `mgn`, `markup`, `profit` |
| `dept` | GW | 부서 | `department`, `org` |
| `todo` | GW | 할 일 | `task` |
| `leave` | GW | **휴가만** | `vac`, `vacation` |
| `absence` | GW | 휴직 | `leave` |
| `resign` | GW | 퇴사 | `leave` |
| `appr` | GW | 전자결재 | `approval`, `elec` |
| `board` | GW | 게시판 | `bbs`, `notice` |
| `asset` | GW | 자산 | `eqp`, `equip` |
| `sched` | GW | 일정 | `schedule`, `cal` |

**금지어 `seq`**: PK 컬럼 `seq`, 참조 접미 `_seq`, PostgreSQL `SEQUENCE`와 혼동되므로 정보 구간에 쓰지 않는다.

---

## 7. 공통코드 그룹 규칙

- 그룹 이름(`group_cd`)은 대문자 `_` 연결, 20자 이내. 끝말은 컬럼 접미와 맞춘다: 상태 `*_STS`, 유형 `*_TP`, 코드 `*_CD`.
- 코드 값(`code_cd`)은 대문자, 10자 이내 권장.
- 여부는 그룹 **`YN_CD` 하나**(`Y`/`N`). 컬럼마다 `USE_YN`·`LOCK_YN` 같은 그룹을 만들지 않는다.
- 시스템 구분은 그룹 **`SYS_CD` 하나**(`CM`/`GW`/`ERP`/`HP`). 메뉴의 `sys_cd`와 모듈 권한의 `module_cd`가 같은 코드를 써서 「권한 있는 시스템의 메뉴만 보인다」를 코드 비교 한 번으로 판단한다.

| 구분 | 그룹 |
|------|------|
| 수용 | `YN_CD`, `SYS_CD`, `EMP_TP`, `ROLE_TP`, `LANG_TP` |
| 수용(업무 슬라이스에서 시드) | `QUOTE_STS`, `QUOTE_TP`, `SUPPL_TP`, `LINE_TP`, `PROJECT_CLS1_TP`, `PROJECT_CLS2_TP`, `CUSTOMER_TP`(견적 슬라이스 data/V5), `APPR_STS`, `INQ_STS`, `INQ_TP`, `NUMBERING_TP` |
| 보류(재검토 후 결정, 시드·참조 금지) | `MENU_TP`, `AUDIT_TP` |
| 폐기·금지 | `MODULE_TP`, `AUTH_MODULE`, `YN`, `SYS`, `USE_YN`, `LOCK_YN`, `PW_INIT_YN`, `EMP_KIND`(→`EMP_TP`) |

---

## 8. 인덱스·제약 이름

| 종류 | 형식 | 예 |
|------|------|----|
| 인덱스 | `ix_{테이블약어}_{컬럼…}` | `ix_cm_user_dept` |
| UNIQUE | `uk_{테이블약어}_{컬럼…}` | `uk_cm_user_login` |
| CHECK | `ck_{테이블약어}_{컬럼…}` | `ck_cm_user_use` |
| FK | `fk_{테이블약어}_{참조…}` | `fk_cm_user_role_role` |

- **테이블약어** = 테이블명에서 `tb_`와 성격 접미를 뺀 것. 예 `tb_cm_user_role_s` → `cm_user_role`. 마스터·상세를 구분해야 할 때만 성격을 남긴다(`cm_code_m`, `cm_code_d`).
- PK는 항상 `seq`. 업무 식별자(`login_id`, `group_cd`, `menu_cd` 등)는 UNIQUE. FK는 가능하면 업무 키(`_id`/`_cd`)를 참조한다.

---

## 9. 공통 채번 테이블 사용법

업무 번호(문의 접수번호, 사번, 자산번호, 견적번호 등)는 **`tb_cm_numbering_m` 하나**로 발급한다. 업무별 채번 테이블을 만들지 않는다.

| 컬럼 | 타입 | 설명 |
|------|------|------|
| `numbering_tp` | `VARCHAR(20)` | 어떤 번호인지. 공통코드 `NUMBERING_TP`. 예 `INQ`, `EMP`, `ASSET`, `QUOTE` |
| `sub_tp` | `VARCHAR(20)` | 같은 번호 안의 세부 구분. 없으면 `-`(UNIQUE에 NULL을 넣지 않기 위해) |
| `base_date` | `DATE` | 번호가 1부터 다시 시작하는 기간의 시작일(KST). 일자별이면 그날, 연도별이면 1월 1일 |
| `issue_cnt` | `INTEGER` | 그 기간에 마지막으로 발급한 순번 |
| + 기본 컬럼 | | |

UNIQUE (`numbering_tp`, `sub_tp`, `base_date`). 발급은 **업무 저장과 같은 트랜잭션**에서 한다:

```sql
INSERT INTO tb_cm_numbering_m (numbering_tp, sub_tp, base_date, issue_cnt, reg_id, upd_id)
VALUES (:tp, :sub, :base_date, 1, :login_id, :login_id)
ON CONFLICT (numbering_tp, sub_tp, base_date) DO UPDATE
   SET issue_cnt = tb_cm_numbering_m.issue_cnt + 1,
       upd_id = EXCLUDED.upd_id, upd_dt = CURRENT_TIMESTAMP
RETURNING issue_cnt;
```

- 행 잠금으로 동시 발급이 직렬화되고, 업무 저장이 롤백되면 번호 증가도 롤백된다.
- 번호 문자열 형식(예 `INQ-20261218-0001`)은 업무 문서에서 정하고, 결과는 업무 테이블의 `_no` 컬럼에 저장한다. 순번 상한은 앱에서 검사한다.

---

## 10. 감사 로그 규칙

`tb_cm_audit_h` (이력 테이블, INSERT·SELECT만).

- 발생 일시는 **`reg_dt` 하나**(KST). 별도 `log_dt`를 두지 않는다.
- `reg_id`는 NOT NULL. 로그인 전 행위(없는 ID로 로그인 실패 등)는 **`ANONYMOUS`**.
- 대상은 `target_tp`(유형) + `target_key`(키, `VARCHAR(50)`) + `target_login_id`(대상 사용자).
- 사유는 `action_desc`(`VARCHAR(1000)`). 결과는 `result_cd`(`SUCCESS`·`FAIL`·`DENIED`) — 한 번 정해지는 결과라 `_sts`가 아니다.
- 개인정보 **값**은 남기지 않는다. 바뀐 컬럼 이름만 `changed_cols`에, 개인정보 접근 여부는 `pi_yn`.
- 행위 코드 예: `LOGIN`, `LOGIN_FAIL`, `LOGOUT`, `ACCT_LOCK`, `PW_CHANGE`, `PW_RESET`, `VIEW_PI`, `UNMASK`, `DOWNLOAD`, `CREATE`/`UPDATE`/`DELETE`, `PERM_CHG`. (그룹명 `AUDIT_TP`는 보류)

---

## 11. 시간 기준 (KST)

- `_dt`: `TIMESTAMP`(without time zone)에 KST 벽시계 시각. 예 서울 2026-12-18 10:43 → DB `2026-12-18 10:43:00`. `TIMESTAMPTZ`는 쓰지 않는다.
- `_date`: KST 날짜. 일자별 채번·기간 계산도 KST 날짜로 한다.
- DB 세션 timezone, JVM·Hibernate(`hibernate.jdbc.time_zone`), 앱의 `Clock`/`ZoneId`를 모두 `Asia/Seoul`로 맞춘다. DB 기본값 `CURRENT_TIMESTAMP`도 KST가 되어야 한다.
- API 응답의 일시는 `+09:00` 오프셋을 붙인다. 예 `2026-12-18T10:43:00+09:00`.

---

## 12. 개인정보·비밀값

- 비밀번호는 단방향 해시만(`*_hash`). 평문·복호화 가능 암호 금지.
- 주민등록번호는 사용자 마스터에 두지 않는다.
- 감사 로그·애플리케이션 로그에 개인정보 값을 남기지 않는다.
- 실제 비밀값·운영 DB 접속 정보·실제 개인정보는 저장소(SQL 시드 포함)에 올리지 않는다.

---

## 13. 헷갈리기 쉬운 것 Q&A

**Q. `_cnt`와 `_cont`는?**
`_cnt`는 건수·횟수(정수), `_cont`는 1000자를 넘을 수 있는 긴 본문(`VARCHAR(4000)`)이다. 짧은 설명은 `_desc`.

**Q. `_dt`와 `_date`는?**
타입으로 정한다. `TIMESTAMP`면 `_dt`, `DATE`면 반드시 `_date`. `expire_dt`(DATE)는 틀리고 `expire_date`가 맞다.

**Q. `_id`, `_key`, `_no`, `_seq`는 어떻게 고르나?**
- 로그인 아이디 → `_id` (`reg_id`, `grant_id`)
- 로그인 아이디가 아닌 식별 문자열 → `_key` (`target_key`)
- 채번으로 만든 번호 문자열, 외부 기관이 발급한 등록번호 → `_no` (`quote_no`, `biz_reg_no`)
- 업무 키가 없는 테이블의 PK를 참조 → `_seq` (`gw_post_seq`)

**Q. `_cd`와 `_tp`는?**
무엇을 가리키거나 다른 테이블을 참조하면 `_cd`(`dept_cd`, `menu_cd`), 행을 종류로 나누면 `_tp`(`inquiry_tp`, `lang_tp`), 처리 흐름의 현재 단계면 `_sts`.

**Q. `_ord`는 주문인가?**
아니다. 정렬·표시 순서만이다. 주문·수주는 `business` 단어를 쓴다.

**Q. `_nm`은 사람 수(명)로 오해되지 않나?**
`_nm`은 명칭(이름) 전용이다. 인원·건수는 `_cnt`.

**Q. 사유 컬럼은 `_reason`?**
아니다. 사유는 자유 서술 설명이라 `_desc`(`grant_desc`, `action_desc`).

**Q. 전화번호는 `_no`?**
아니다. `_no`는 채번 번호와 외부 기관이 발급한 등록번호(사업자등록번호 등)에만 쓴다. 전화번호는 `_tel`(`mobile_tel`, `contact_tel`).

**Q. 긴 글은 `TEXT`로 하면 안 되나?**
`VARCHAR(4000)`(`_cont`)을 쓴다. PostgreSQL에서 저장·성능은 같고, DB가 길이 상한을 지켜 주며 「문자열은 VARCHAR」 규칙에 예외가 생기지 않는다.

**Q. 휴가·휴직·퇴사는?**
휴가만 `leave`, 휴직 `absence`, 퇴사 `resign`.

---

## 14. 좋은 예 / 나쁜 예

나쁜 예:

```sql
CREATE TABLE tb_gw_leave_h (                -- 휴직인데 leave, 라인인데 _h
    seq          BIGINT PRIMARY KEY,
    emp_id       VARCHAR(20),               -- 사번은 _no
    leave_st     CHAR(2),                   -- _st 금지, CHAR 금지
    start_dt     DATE,                      -- DATE는 _date
    reason       TEXT,                      -- 무접미·TEXT 금지
    mobile_no    VARCHAR(20),               -- 전화번호는 _tel
    del_flag     CHAR(1)                    -- 논리삭제는 use_yn
);
```

좋은 예:

```sql
CREATE TABLE tb_gw_absence_m (
    seq            BIGINT         GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    emp_no         VARCHAR(20)    NOT NULL,
    absence_tp     VARCHAR(20)    NOT NULL,
    absence_sts    VARCHAR(20)    NOT NULL DEFAULT 'REQ',
    start_date     DATE           NOT NULL,
    end_date       DATE,
    absence_desc   VARCHAR(1000),
    contact_tel    VARCHAR(20),
    use_yn         VARCHAR(1)     NOT NULL DEFAULT 'Y',
    reg_id         VARCHAR(20)    NOT NULL,
    reg_dt         TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    upd_id         VARCHAR(20)    NOT NULL,
    upd_dt         TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT ck_gw_absence_period CHECK (end_date IS NULL OR end_date >= start_date),
    CONSTRAINT ck_gw_absence_use CHECK (use_yn IN ('Y', 'N'))
);
CREATE INDEX ix_gw_absence_emp ON tb_gw_absence_m (emp_no);
```

(예시용이다. 휴직 테이블의 실제 설계는 사원관리 슬라이스에서 정한다.)

---

## 15. 스키마 PR 리뷰 점검표

- [ ] 테이블명이 `tb_{시스템}_{정보}_{성격}`이고 정보 구간이 단어 사전에 있다
- [ ] 헤더-라인은 `_m`/`_d`, `_h`는 이력(append)에만 썼다
- [ ] 모든 문자열이 `VARCHAR`다(`CHAR`·`TEXT` 없음)
- [ ] `_cd`·`_tp`·`_sts`는 `VARCHAR(20)`, `_yn`은 `VARCHAR(1)` + CHECK
- [ ] 상태는 `_sts`(`_st`·`_stat` 없음), 유형은 `_tp`, 식별·FK는 `_cd`
- [ ] `DATE`는 `_date`, `TIMESTAMP`는 `_dt`, `TIMESTAMPTZ` 없음
- [ ] `_id`는 로그인 아이디만, 그 밖의 키는 `_key`·`_no`·`_seq`
- [ ] 접미가 이름 맨 끝에 있다(수식어는 접미 앞)
- [ ] 무접미 컬럼은 4장 도메인 표에 있는 이름·길이다
- [ ] 기본 컬럼(`seq`, `use_yn`, `reg_*`, `upd_*`)이 있다. `_h`는 `use_yn`·`upd_*` 없음
- [ ] 인덱스·제약 이름이 `ix_`/`uk_`/`ck_`/`fk_` + 테이블약어 형식이다
- [ ] `_rt` 컬럼은 저장 범위를 주석에 적었다
- [ ] 새 채번 테이블을 만들지 않고 `tb_cm_numbering_m`을 쓴다
- [ ] 공통코드 그룹 이름이 접미와 맞고(`*_STS`, `*_TP`), 보류 그룹을 참조하지 않는다
- [ ] 시드에 실제 개인정보·평문 비밀번호·비밀값이 없다
- [ ] 이미 공유·운영 DB에 적용된 Flyway 파일을 고치지 않고 새 버전을 추가했다

---

## 16. 새 단어·도메인·코드 그룹 추가 절차

1. 기존 단어·접미·도메인으로 표현할 수 있는지 먼저 확인한다(같은 뜻은 같은 이름).
2. 없으면 규칙 문서에 **먼저 등록하는 PR**을 낸다: 단어 사전(허용어·쓰지 말 것), 무접미 도메인 표(이름·타입·길이 근거), 공통코드 그룹 표(그룹명·상세 초안·상태) 중 해당하는 곳.
3. 규칙 문서 결정 기록에 일자·항목·결정을 한 줄 남긴다.
4. 등록이 머지된 뒤 그 이름으로 테이블·컬럼·시드를 만든다. 등록하지 않은 이름으로 컬럼을 만들지 않는다.
5. 규칙과 맞지 않는 경우가 생기면 예외를 만들지 말고 규칙 변경을 제안한다.

---

## 17. 결정 이력 요약

| 일자 | 결정 | 근거 |
|------|------|------|
| 2026-12-17 | 테이블명 `tb_{시스템}_{정보}_{성격}`, 공통도 `tb_cm_` | 시스템·성격이 이름에서 바로 보이게 |
| 2026-12-17 | 여부 그룹 `YN_CD`, 시스템 그룹 `SYS_CD` 하나씩 | 그룹 난립·예약어 혼동 방지 |
| 2026-12-18 | 규칙에 예외 없음 | 예외는 유지보수 난이도를 올림 |
| 2026-12-18 | 문자열은 `VARCHAR`, `CHAR` 미사용 | 패딩·trim 문제 제거, 규칙 단순화 |
| 2026-12-18 | `_cd`·`_tp`·`_sts` 모두 `VARCHAR(20)` | 접미별 길이 예외 제거 |
| 2026-12-18 | 상태 접미 `_st` → `_sts` | 상태·스타일·통계 혼동 방지 |
| 2026-12-18 | `_id`는 로그인 아이디만, 일반 키는 `_key` | 같은 접미의 다른 의미 제거 |
| 2026-12-18 | `DATE`는 `_date`, `TIMESTAMP`는 `_dt` | 타입과 이름 일치 |
| 2026-12-18 | 헤더=`_m`, 라인=`_d`, `_h`는 이력만 | 성격 접미 판단 기준 명확화 |
| 2026-12-18 | 모든 시간은 KST | 화면·DB·엑셀 값 일치 |
| 2026-12-18 | 긴 본문 `_cont` `VARCHAR(4000)` | 1000자 초과 본문 수용, `TEXT` 예외 회피 |
| 2026-12-18 | 공통 채번 테이블 `tb_cm_numbering_m`(`numbering_tp`) | 업무마다 채번 테이블을 만들지 않음 |
| 2026-12-18 | 감사 로그 `reg_dt`만, `reg_id` NOT NULL(`ANONYMOUS`), `result_cd` 유지 | 기본 컬럼 규칙과 일치 |
| 2026-12-18 | 접미는 이름 맨 끝, `_seq` 등록, `seq` 정보 구간 금지 | 이름만 보고 도메인을 알 수 있게 |
| 2026-12-18 | 무접미 도메인 등록제, 경로 `_uri`·사유 `_desc`·전화 `_tel`, 이메일 254 등 길이 확정 | 같은 뜻 같은 이름 |
| 2026-12-18 | `_nm` 유지(명칭), 대체 텍스트 `*_alt_nm` | 기존 접미로 흡수 |
| 2026-12-18 | 운영 DB 생성 전 1회: 초기 Flyway SQL을 이 규칙대로 재작성 + 로컬 DB 초기화(`schema_marker` 제거 포함) | 운영 전이라 이력 보존 부담 없음. 운영 DB 생성 후에는 새 버전으로만 변경 |

---

## 버전 이력

| 버전 | 일자 | 내용 |
|---|---|---|
| v1.0 | 2026-12-18 | 확정. 버전 표기 시작(2026-12-18) |
| v1.1 | 2026-12-19 | 견적 슬라이스 등록 반영: 단어 `merge`·`margin`, 도메인 `ADDR`, 견적 공통코드 그룹(db-naming-rules v1.2) |
| v1.2 | 2026-12-19 | `_no`에 외부 기관이 발급한 등록번호 포함(db-naming-rules v1.5, D-NAME-12) |
