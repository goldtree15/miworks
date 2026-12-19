# DB 네이밍·용어·도메인 규칙 (통합)

버전: **v1.5** · 확정: 2026-12-18 · 내용 추가·변경 시 버전업(v1.1 …)

상태: **확정, 2026-12-18**
이전 확정일: 2026-12-17 (Asia/Seoul) · 근거: `common-table-design-intent.md`(로컬 설계 문서, 미공개) (옵션 1 확정)
통합: 기존 `db-glossary-domains.md`(용어·도메인·공통코드 그룹)를 이 문서로 합쳤다. 원본 백업은 저장소 밖 `C:\Dev\miworks-docs-backup\20261218\`.
관련: `common-tables-design.md`(로컬 설계 문서, 미공개)

레포 기존 `data-model.md`의 `tb_user`·`tb_code` 등 접두어 없는 이름과 §1.3 이름·타입 규칙은 **본 규칙으로 대체**한다. 운영 DB 생성 전 1회성 예외로 초기 Flyway SQL(table/V1~V9, data/V1~V4)을 본 규칙대로 재작성했다(2026-12-18, 부록 A). 이후에는 적용된 Flyway를 수정하지 않고 새 버전으로만 바꾼다.

용어·도메인을 한곳에 모아 ERP·그룹웨어·홈페이지가 같은 이름으로 스키마를 이어가게 한다.

## 목차

0. 원칙 · 1. 테이블명 · 2. 컬럼 접미·타입·도메인 · 3. 기본 컬럼 · 4. 인덱스·제약 · 5. 개인정보·비밀값 · 6. 용어 정리 · 7. 시스템 코드(`SYS_CD`) · 8. 공통코드 그룹 · 9. 감사 행위 코드 · 10. 기존 문서와의 정리 · 11. 미확정 · 12. 공통 채번 테이블 · 부록 A. 현행 스키마 비준수 목록

---

## 0. 원칙 (확정 · 2026-12-18)

- **규칙에 예외를 두지 않고 일관되게 유지한다.** 예외는 유지보수 난이도를 올린다. (GoldTree 확정, 2026-12-18)
- 규칙에 맞지 않는 기존 스키마는 **예외로 남기지 않고 고친다**(운영 DB 전에는 초기 SQL 재작성, 이후에는 새 Flyway 버전 — 부록 A).
- 규칙으로 표현하기 어려운 경우가 생기면 예외를 만들지 말고 **규칙 자체를 고친다**(§11에 올려 결정 후 반영).

---

## 1. 테이블명

형식 (소문자·단수):

```text
tb_{시스템}_{정보}_{성격}
```

| 구간 | 허용 값 | 의미 |
|------|---------|------|
| 시스템 | `hp` · `gw` · `erp` · `cm` | 홈페이지 · 그룹웨어 · ERP · **공통** (§7 `SYS_CD`와 대응) |
| 정보 | **§1.3 단어 사전**의 영문 단수 명사(복합은 `_` 연결) | 테이블이 담는 업무 정보 |
| 성격 | `m` · `d` · `h` · `s` | 마스터 · 상세 · 이력 · 서브(연결·부가) |

### 1.1 성격 접미

| 접미 | 이름 | 쓰는 때 |
|------|------|---------|
| `_m` | 마스터 | 독립 식별 가능한 주체·기준 데이터. 헤더-라인 구조의 **헤더** |
| `_d` | 상세 | **한 마스터에 종속된 행**(코드 상세·라인·세부 값). 헤더-라인 구조의 **라인** |
| `_h` | 이력 | **추가만(append)** 하는 변경·감사 기록. 이력이 아닌 라인·상세에 쓰지 않는다 |
| `_s` | 서브 | **두 마스터를 잇는 연결·할당 행**(N:M), 부가 속성 행 |

성격 접미는 위 4개만 쓴다. 채번은 업무별 테이블 없이 공통 채번 테이블(`_m`) 하나로 한다(§12).

**판단 기준 (확정 · 2026-12-18)**
- 헤더-라인 구조는 **헤더 = `_m`, 라인 = `_d`**. 예: 견적 `tb_erp_quote_m`(헤더) + `tb_erp_quote_line_d`(라인).
- `_d`는 한 마스터에만 종속된다. 예: `tb_cm_code_d`(그룹 `tb_cm_code_m`의 상세).
- `_s`는 두 마스터를 잇는다. 예: `tb_cm_user_role_s`(사용자–역할), `tb_cm_role_menu_s`(역할–메뉴).
- `_h`는 이력(append)만. 예: `tb_cm_audit_h`.

### 1.2 예

| 테이블 | 설명 |
|--------|------|
| `tb_cm_user_m` | 공통 사용자(로그인·권한) 마스터 |
| `tb_cm_code_m` | 공통코드 그룹 마스터 |
| `tb_cm_code_d` | 공통코드 상세 |
| `tb_cm_menu_m` | 메뉴 마스터 |
| `tb_cm_role_m` | 역할 마스터 |
| `tb_cm_role_menu_s` | 역할–메뉴 권한 |
| `tb_cm_user_role_s` | 사용자–역할 |
| `tb_cm_user_module_s` | 사용자–모듈 사용권한(할당) |
| `tb_cm_audit_h` | 감사 로그(이력) |
| `tb_hp_inquiry_m` | 홈페이지 문의접수 마스터 |

업무 전용은 시스템 접두를 붙인다. 예: `tb_erp_quote_m`, `tb_gw_todo_m`.

### 1.3 정보 구간 단어 사전 (고정)

정보 구간은 아래 **허용 영문만** 쓴다. 팀마다 `usr`/`user`처럼 줄이지 않는다. 새 단어가 필요하면 이 표에 추가한 뒤 테이블을 만든다.

복합 정보는 사전 단어를 `_`로 연결한다. 예: `role_menu`, `user_role`, `user_module`, `quote_line`.

#### 1차 공통에 사용 (확정)

| 허용 단어 | 한글 | 쓰지 말 것 | 비고 |
|-----------|------|------------|------|
| `user` | 사용자 | `usr`, `member`, `emp`(로그인 테이블) | `tb_cm_user_m` |
| `code` | 공통코드 | `cd`, `cmm_cd` | 그룹=`code_m`, 상세=`code_d` |
| `menu` | 메뉴 | `mn`, `menus` | |
| `role` | 역할 | `auth_grp`, `grade`(역할 대신) | 등급코드는 컬럼 `*_cd` |
| `audit` | 감사로그 | `log`(단독), `hist`(성격 `_h`와 중복) | `tb_cm_audit_h` |
| `module` | 모듈(사용권한) | `mod` | `user_module` 복합. `module_cd` 값은 공통코드 **`SYS_CD`**(§7). `MODULE_TP`/`AUTH_MODULE` 폐기 |
| `numbering` | 채번(업무 번호 발급) | `seq`, `no_seq`, `numb` | `tb_cm_numbering_m`(§12). 확정 2026-12-18 |

#### ERP / 그룹웨어 후보 (곧 사용 · 표기 고정)

| 허용 단어 | 영역 | 한글 | 쓰지 말 것 |
|-----------|------|------|------------|
| `quote` | ERP | 견적 | `est`, `estimate` |
| `item` | ERP | 항목(매입·매출 코드) | `itm`, `goods` |
| `customer` | ERP | 거래처 | `cust`, `client`, `vendor`(매입처 전용명) |
| `business` | ERP | 수주사업 | `biz`(테이블 정보 구간), `order` |
| `project` | ERP | 프로젝트 | `proj` |
| `sales` | ERP | 매출 내역 | `sale`(단수 혼용 금지 — 내역은 `sales`로 고정) |
| `purchase` | ERP | 매입 내역 | `purc`, `buy` |
| `merge` | ERP | 통합(견적 여러 건을 묶음). `quote_merge` 복합 (2026-12-19) | `integ`, `combine`, `bundle` |
| `margin` | ERP | 마진. `quote_margin`(견적 마진 이력) 복합 (2026-12-19) | `mgn`, `markup`, `profit`(이익과 구분) |
| `file` | 공통·ERP | 첨부·파일 메타 | `attach`, `atch` |
| `dept` | GW | 부서 | `department`, `org`(조직 전체와 구분) |
| `todo` | GW | 할 일 | `task`(일정 작업과 구분) |
| `leave` | GW | 휴가 **만** | `vac`, `vacation`. 휴직·퇴사에 쓰지 않음 |
| `absence` | GW | 휴직 | `leave`(휴가와 혼동) |
| `resign` | GW | 퇴사 | `leave`(휴가와 혼동) |
| `appr` | GW | 전자결재 | `approval`, `elec` |
| `board` | GW | 게시판 | `bbs`, `notice`(게시판 종류는 코드) |
| `asset` | GW | 자산 | `eqp`, `equip` |
| `sched` | GW | 일정·스케줄 | `schedule`, `cal` |

#### 홈페이지 (확정 · 2026-12-17)

| 허용 단어 | 영역 | 한글 | 쓰지 말 것 |
|-----------|------|------|------------|
| `inquiry` | HP | 문의(접수) | `inq`(단독 정보구간), `contact`(테이블 정보구간), `qna` |

예: `tb_hp_inquiry_m`. 설계: `homepage-inquiry-table-design.md`(로컬 설계 문서, 미공개).

**가정**: `sales`만 복수형으로 둔다(매입·매출 내역 관례). 그 외 정보 단어는 단수. 후보 표에 없는 단어는 미확정으로 두고 추정 약어를 쓰지 않는다.

**금지어 — `seq`** (확정 · 2026-12-18): `seq`는 정보 구간 단어로 쓰지 않는다. PK 컬럼 `seq`, 참조 접미 `_seq`(§2.1), PostgreSQL `SEQUENCE`와 혼동되기 때문이다. 채번 테이블은 `numbering`(§1.3 공통 단어, §12)을 쓴다.

---

## 2. 컬럼 접미·타입·도메인

### 2.0a 접미 위치 (확정 · 2026-12-18)

- **도메인 접미는 컬럼 이름 맨 끝에 둔다.** 언어 구분 등 수식어는 접미 앞에 둔다. 예 `work_en_nm`(○) · `work_nm_en`(×), `summary_en_desc`(○) · `summary_desc_en`(×), `user_en_nm`(○) · `user_nm_en`(×).

### 2.0 문자열 타입 기준 (확정 · 2026-12-18)

- **문자열 컬럼은 `VARCHAR`가 기준이다. `CHAR`는 쓰지 않는다.** 코드(`_cd`/`_sts`/`_tp`)·여부(`_yn`)도 `VARCHAR`로 둔다.
- 고정 길이가 필요하면 `CHAR` 대신 `VARCHAR(n)` + `CHECK`로 값을 제한한다. 예: `_yn`은 `VARCHAR(1)` + `CHECK (col IN ('Y','N'))`.
- 정수는 `INTEGER`(= PostgreSQL `INT`, 같은 타입)로 쓴다.

### 2.1 접미 · 도메인 표

| 접미 | 의미 | 도메인 | 타입(PostgreSQL 초안) | 비고 |
|------|------|--------|----------------------|------|
| `_cd` | 코드 | `CD20` | `VARCHAR(20)` | **대상을 식별하는 코드·FK**. 예 `dept_cd`, `role_cd`, `group_cd`, `code_cd`, `menu_cd`, `sys_cd`. `_cd`·`_tp`·`_sts`는 모두 같은 코드 도메인(§2.2) |
| `_sts` | 상태 | `CD20` | `VARCHAR(20)` | **상태 코드**. 값은 공통코드 그룹 권장. 예 `quote_sts`, `appr_sts`, `user_sts`, `inquiry_sts`. **`_st`·`_stat` 사용 금지**(상태·스타일·통계 혼동) |
| `_tp` | 유형 | `CD20` | `VARCHAR(20)` | **유형 분류 코드**. 값은 공통코드 그룹 권장. 예 `file_tp`, `customer_tp`, `leave_tp`. `_cd`와 구분(아래 판단 기준) |
| `_yn` | 여부 | `YN_CD` | `VARCHAR(1)` | `Y` / `N`만. CHECK 권장. 공통코드 그룹은 **`YN_CD` 하나**(§2.3). 상태·유형 → `_sts` / `_tp` |
| `_nm` | 명칭 | `NM50` / `NM100` / `NM200` | `VARCHAR(50/100/200)` | 화면 표시용 이름(§2.4) |
| `_desc` | 설명 | `DESC1000` | `VARCHAR(1000)` | **명칭(`_nm`) 외 부가 설명**. `rmk`/`remark` 쓰지 않음 — `_desc`로 통일. NULL 허용(기본). 예 `code_desc`, `role_desc`. **단독 컬럼명 `desc` 금지**(SQL 예약어). **정렬 방향(내림차순)을 `_desc`로 표현 금지** |
| `_cont` | 긴 본문 | `CONT4000` | `VARCHAR(4000)` | **1000자를 넘을 수 있는 본문**(문의 내용·게시글 본문 등). 짧은 부가 설명은 `_desc`. 예 `inquiry_cont`. `_cnt`(건수)와 혼동 주의 |
| `_id` | 로그인 아이디 | `LOGIN_ID` | `VARCHAR(20)` | **로그인 아이디 전용**. 예 `login_id`, `reg_id`, `upd_id`, `grant_id`, `target_login_id`. 일반 대상·업무 키에 쓰지 않는다(→ `_key`) |
| `_key` | 업무 키 | `KEY50` | `VARCHAR(50)` | **일반 대상·업무 키**(로그인 아이디가 아닌 식별 문자열). PK `seq`와 별개 UNIQUE 업무키·참조 키. 예 `target_key`, `work_key`, `file_key` |
| `_no` | 번호 | `NO` | `VARCHAR(20)` 초안 | 업무 채번 문자열(견적번호·전표번호·사번·문서번호 등)과 **외부 기관이 발급한 등록번호**(사업자등록번호 `biz_reg_no` 등, 2026-12-19). 전화번호는 등록번호가 아니므로 `_tel`. `_id`(로그인)·`_key`(업무 키)와 구분. 숫자만이어도 앞자리 0·접두 문자를 위해 문자형. 채번 규칙(접두·연도·순번)은 업무별 문서 |
| `_dt` | 일시 | `DT` | `TIMESTAMP` (without time zone) | 표시 `yyyy-MM-dd HH:mm:ss` (Q-5). **일시(날짜+시각)만**. **저장 기준: KST(Asia/Seoul)** — KST 벽시계 시각을 그대로 저장(§2.7) |
| `_date` | 일자 | `DATE` | `DATE` | 표시 `yyyy-MM-dd` (Q-5). 예 권한 시작·종료일. **`DATE` 타입 컬럼은 반드시 `_date`**(`_dt` 금지). **일자 기준: KST(Asia/Seoul) 날짜**(§2.7) |
| `_amt` | 금액 | `AMT` | `NUMERIC(18,2)` 초안 | 정수 16 + 소수 2. 공급가·세액·합계 등. 통화=원(별도 통화코드 컬럼 없음, 1차) |
| `_qty` | 수량 | `QTY` | `NUMERIC(18,4)` 초안 | 정수 14 + 소수 4. 소수 수량(㎡·시간 등) 대비. 단위는 `unit_cd` 등 별도 코드 |
| `_cnt` | 건수·횟수 | `CNT` | `INTEGER` 초안 | **건수·횟수(숫자)만**. 내용·설명은 `_desc`. 기본 0. 음수 불가 시 CHECK ≥ 0. 예 `login_fail_cnt`, `row_cnt`. 대용량 카운터가 필요하면 추후 `BIGINT` |
| `_ord` | 순서 | `ORD` | `INTEGER` 초안 | **정렬·표시 순서에만** 사용. 기본 0. 예 `sort_ord`, `disp_ord`, `menu_ord`. **주문·수주 뜻으로 `order`/`ord` 사용 금지**(수주사업은 `business`). `_cnt`(건수)와 구분 |
| `_rt` | 비율 | `RT` | `NUMERIC(9,4)` 초안 | 정수 5 + 소수 4. 접미 `_rt` 유지. **저장 범위(0~1 또는 0~100)를 컬럼 주석에 반드시 적는다**. `%` 문자 저장 금지 |
| `_seq` | seq 참조 | `SEQ` | `BIGINT` | **다른 테이블의 `seq`(PK)를 참조하는 컬럼**. 참조 대상 테이블에 업무 키(`_id`·`_cd`·`_no`·`_key`)가 없을 때만 쓴다. 예 `gw_post_seq`. 단독 컬럼명 `seq`는 자기 테이블 PK 전용 |

- **여부**만 `_yn`(1자). 값은 공통코드 **`YN_CD`**(`Y`/`N`)만 사용. 컬럼명 `use_yn`·`lock_yn` 등과 그룹명을 혼동하지 말 것.
- **상태**는 `_sts`, **유형**은 `_tp`, **식별 코드**는 `_cd`. 셋 다 같은 코드 도메인 `CD20`(`VARCHAR(20)`)이고 의미로만 구분한다.
- 예전 Q-2「상태 플래그 2자리」는 본 규칙(`_sts`)으로 **대체**(확정).
- 코드 체계(항목코드 등 업무 채번)와 사번 규칙은 본 문서 범위 밖이다.

**`_cd` vs `_tp` 판단 기준 (확정 · 2026-12-18)**

| 질문 | 쓰는 접미 | 예 |
|------|-----------|----|
| 이 값이 **무엇인지(어떤 대상인지) 가리키거나 다른 테이블을 참조(FK)** 하는가? | `_cd` | `dept_cd`(부서), `role_cd`(역할), `menu_cd`(메뉴), `sys_cd`(시스템) |
| 이 값이 행을 **종류·분류로 나누는** 값인가? | `_tp` | `file_tp`(파일 종류), `inquiry_tp`(문의 유형), `lang_tp`(언어), `customer_tp`(거래처 유형) |
| 이 값이 처리 흐름의 **현재 단계**인가? | `_sts` | `quote_sts`, `appr_sts`, `inquiry_sts` |

### 2.2 코드 길이 (확정 · 2026-12-18)

- **`_cd`·`_tp`·`_sts` 컬럼은 모두 `VARCHAR(20)`**(코드 도메인 `CD20` 하나). 컬럼별·접미별 길이 예외를 두지 않는다(§0 원칙).
- 코드 컬럼 길이는 20자이지만, **값은 가능한 짧게(권장 10자 이내)** 짓는다. 새 코드 이름을 정할 때 길이를 먼저 확인한다.
- 기획서의 「코드성 컬럼은 모두 10자리」(2026-12-11, `data-model.md` §1.1)는 이 규칙으로 **대체**한다(§10).

| 도메인 | 컬럼 | 물리 타입 | 길이 |
|--------|------|-----------|------|
| `CD20` | 모든 `_cd`·`_tp`·`_sts` (`group_cd`, `code_cd`, `menu_cd`, `upper_menu_cd`, `role_cd`, `dept_cd`, `sys_cd`, `module_cd`, `action_cd`, `result_cd`, `lang_tp`, `inquiry_tp`, `inquiry_sts` …) | `VARCHAR(20)` | ≤20 (값 권장 ≤10) |

### 2.3 여부 (`_yn`) · 공통코드 그룹 `YN_CD` (확정)

| 도메인 | 물리 타입 | 허용 값 |
|--------|-----------|---------|
| `YN_CD` | `VARCHAR(1)` | `Y`, `N` |

CHECK: `CHECK (col IN ('Y','N'))`.

**공통코드 규칙 (GoldTree 확정)**
- 여부 값의 공통코드 그룹은 **`YN_CD` 단 하나**. 상세 코드는 `Y` · `N`만.
- (구칭 `YN` → **`YN_CD`**. 컬럼 접미 `_yn`·`use_yn` 등은 그대로.)
- **금지**: 컬럼마다 여부 그룹을 쪼개지 않는다. 예) `USE_YN` · `LOCK_YN` · `PW_INIT_YN` · `READ_YN` 등 **여부용 그룹 추가 금지**.
- `use_yn` · `lock_yn` · `pw_init_yn` · `read_yn` 등은 **컬럼명**일 뿐, 공통코드 `group_cd`가 아니다. 화면·검증·라벨은 모두 그룹 `YN_CD`를 참조한다.

### 2.4 명칭 (`_nm`) · 설명 (`_desc`) · 긴 본문 (`_cont`)

| 도메인 | 접미 | 물리 타입 | NULL | 용도 |
|--------|------|-----------|------|------|
| `NM50` | `_nm` | `VARCHAR(50)` | 업무별 | 코드명·역할명·짧은 표시명 |
| `NM100` | `_nm` | `VARCHAR(100)` | 업무별 | 사용자명 등 |
| `NM200` | `_nm` | `VARCHAR(200)` | 업무별 | 메뉴명 등 |
| `DESC1000` | `_desc` | `VARCHAR(1000)` | **허용(기본)** | 부가 설명. `_nm`과 구분. **합의: 길이 1000, `code_desc`/`role_desc` — `rmk` 미사용** |
| `CONT4000` | `_cont` | `VARCHAR(4000)` | 업무별 | 긴 본문. 1000자를 넘을 수 있는 내용만. 길이 상한은 DB에 둔다(`TEXT` 사용 안 함) |

예: `code_nm`(필수 표시명) + `code_desc`(선택 설명, NULL 가능).

### 2.5 아이디·기타 문자열 도메인 — 등록 표 (확정 · 2026-12-18)

- **접미 없는(또는 §2.1에 없는 끝말을 쓰는) 새 문자열 컬럼은 만들기 전에 이 표에 먼저 등록한다.** 등록하지 않은 이름·길이로 컬럼을 만들지 않는다(§2.9).
- 같은 뜻은 같은 끝말을 쓴다: 경로 `_uri`, 사유 `_desc`(§2.4), 전화번호 `_tel`.

| 도메인 | 등록 컬럼 이름(끝말) | 물리 타입 | 용도 · 길이 근거 |
|--------|----------------------|-----------|------------------|
| `LOGIN_ID` | `_id` | `VARCHAR(20)` | **로그인 아이디 전용**. `login_id`, `reg_id`, `upd_id`, `grant_id`, `revoke_id`, `target_login_id` |
| `KEY50` | `_key` | `VARCHAR(50)` | 일반 대상·업무 키. `target_key`, `work_key`, `file_key` |
| `EMAIL` | `email` | `VARCHAR(254)` | 이메일 주소 최대 길이 254자(RFC 5321 경로 제한에서 통용되는 값) |
| `TEL` | `*_tel` | `VARCHAR(20)` | 전화번호. 국제 번호 최대 15자리(E.164) + 여유. 숫자만 저장, 형식은 화면에서. 예 `contact_tel`, `mobile_tel` |
| `URI` | `*_uri` | `VARCHAR(300)` | 앱 내부 경로·요청 경로. 예 `menu_uri`, `req_uri` |
| `IP` | `ip_addr` | `VARCHAR(45)` | IPv6 문자열 최대 45자(IPv4 매핑 포함) |
| `UA` | `user_agent` | `VARCHAR(300)` | User-Agent. 넘으면 앱에서 잘라 저장(감사 보조 정보) |
| `HASH` | `*_hash` | `VARCHAR(255)` | 해시 값. 비밀번호 해시(bcrypt 60자·argon2id 약 100자 + 알고리즘 접두어 여유), 파일 내용 SHA-256 16진수 64자(`file_hash`, 2026-12-19) |
| `FILE_EXT` | `file_ext` | `VARCHAR(10)` | 파일 확장자(소문자, 점 제외). 허용 목록 최장 4자(`docx`·`hwpx`) + 여유 (2026-12-19) |
| `FILE_PATH` | `file_path` | `VARCHAR(300)` | 파일 저장소 안 상대 경로(객체 키). 원래 파일명을 쓰지 않는다. 앱 경로 `_uri`와 구분 (2026-12-19) |
| `VER` | `*_ver` | `VARCHAR(20)` | 문구·정책 버전 문자열(예 `2026-12-v1`) |
| `COLS` | `changed_cols` | `VARCHAR(500)` | 변경 컬럼 이름 목록(값 아님) |
| `ADDR` | `base_addr` · `detail_addr` | `VARCHAR(200)` | 주소1(일반 주소 전체)·주소2(세부 주소). C-1 확정 구성. 도로명 주소 전체 + 여유. `ip_addr`(IP)와 다른 도메인이라 끝말 `*_addr`로 묶지 않고 이 두 이름만 등록 (2026-12-19) |

### 2.6 일시·일자 · 기타

| 도메인 | 물리 타입 | 표시 | 비고 |
|--------|-----------|------|------|
| `DT` | `TIMESTAMP` (without time zone) | `yyyy-MM-dd HH:mm:ss` | `reg_dt`, `upd_dt`, `lock_dt` … KST 벽시계 시각 저장 |
| `DATE` | `DATE` | `yyyy-MM-dd` | 권한 시작·종료일. KST 날짜 |
| `SEQ` | `BIGINT` (PK는 IDENTITY) | — | PK `seq`, 참조 컬럼 `*_seq` |
| `FILE_SIZE` | `BIGINT` | — | 파일 크기(바이트). 컬럼 `file_size`. CHECK ≥ 0 (2026-12-19) |

예: `supply_amt`, `vat_amt`, `item_qty`, `login_fail_cnt`, `row_cnt`, `build_sales_rt`, `quote_no`(견적번호), `slip_no`(전표번호), `emp_no`(사번 — 사원관리 범위). 기존 초안 컬럼 `sort_ord`는 `_ord` 규칙과 이미 일치한다.

### 2.7 시간 기준 — KST (확정 · 2026-12-18)

- **일자·일시 등 시간에 관련된 모든 항목의 기준은 KST(Asia/Seoul, UTC+09:00)다.** (GoldTree 확정, 2026-12-18)
- `_dt`는 `TIMESTAMP` without time zone에 **KST 벽시계 시각**을 저장한다. 예: 서울 2026-12-18 10:43 → DB 값 `2026-12-18 10:43:00`. `TIMESTAMPTZ`는 쓰지 않는다.
- `_date`는 KST 기준 날짜다. 일자별 채번(예 문의 접수번호의 `YYYYMMDD`)·기간 계산도 KST 날짜로 한다.
- DB 조회 결과·엑셀 출력 값이 화면 표시와 같다.

**적용 시 따라야 할 점**

| # | 대상 | 내용 |
|---|------|------|
| a | DB·접속 세션 | DB 기본값 `CURRENT_TIMESTAMP`/`CURRENT_DATE`가 KST가 되도록 timezone을 `Asia/Seoul`로 설정한다. 로컬 Docker(`docker/docker-compose.yml`)와 운영 네이버 Cloud DB(파라미터 그룹 또는 접속 옵션) 모두 |
| b | 앱 | JVM 기본 timezone(`-Duser.timezone=Asia/Seoul` 또는 `TZ`)과 Hibernate `hibernate.jdbc.time_zone`을 `Asia/Seoul`로 맞춘다. 앱에서 현재 시각을 만들 때도 `Asia/Seoul` 기준(`Clock`/`ZoneId`)을 쓴다 |
| c | 현행 코드 | 지금은 UTC로 저장 중이다(`decisions.md` D-INQ-9·D-AUTH-15, `hibernate.jdbc.time_zone: UTC`). 규칙 확정 후 코드·설정을 고치고 결정 문서를 갱신한다(부록 A.5) |
| d | API | 응답의 일시는 `+09:00` 오프셋을 붙여 표기한다(현행 유지). 예 `2026-12-18T10:43:00+09:00` |

### 2.8 혼동 방지 · 리뷰 점검표 (확정 · 2026-12-18)

스키마·Flyway PR을 검수할 때 아래를 확인한다.

| # | 점검 | 위반 예 → 바른 예 |
|---|------|-------------------|
| 1 | 상태 접미는 `_sts`만. `_st`·`_stat` 금지 | `quote_st` → `quote_sts` |
| 2 | `DATE` 타입 컬럼은 반드시 `_date`, `TIMESTAMP`는 `_dt` | `expire_dt`(DATE) → `expire_date` |
| 3 | `_id`는 로그인 아이디만. 그 밖의 키는 `_key` | `target_id` → `target_key` |
| 4 | `_ord`는 정렬·표시 순서만. 주문·수주에 `order`/`ord` 금지 | `order_cd`(수주) → `business_cd` |
| 5 | `_cnt`는 건수만. 내용은 `_desc` | `fail_cnt`에 사유 저장 금지 |
| 6 | 단독 컬럼명 `desc` 금지, 정렬 방향을 `_desc`로 표현 금지 | `sort_desc` → `sort_ord` + 정렬 방향은 조회 조건 |
| 7 | `_rt`는 저장 범위(0~1/0~100)를 컬럼 주석에 적음 | 주석 없는 `rate_rt` |
| 8 | 유형 분류는 `_tp`, 식별·FK는 `_cd` | `target_type_cd` → `target_tp` |
| 9 | 헤더-라인은 `_m`/`_d`, `_h`는 이력만 | `tb_erp_quote_h`(라인) → `tb_erp_quote_line_d` |
| 10 | `leave`는 휴가만. 휴직 `absence`, 퇴사 `resign` | `leave_m`(휴직) → `absence_m` |
| 11 | `_cnt`(건수)와 `_cont`(긴 본문)를 혼동하지 않음. 본문은 `_cont`, 짧은 설명은 `_desc` | `inquiry_cnt`(본문) → `inquiry_cont` |

### 2.9 접미 없는 문자열 컬럼 — 도메인 등록제 (확정 · 2026-12-18)

> 상태: **확정**(이름 통일·도메인 길이·등록 규칙). 도메인 표는 §2.5로 합쳤다.

**규칙**: 접미(§2.1)로 표현할 수 없는 문자열 컬럼은 **§2.5 등록 표에 컬럼 이름을 먼저 등록한 뒤** 쓴다. 등록되지 않은 무접미 컬럼은 만들지 않는다. 같은 뜻은 같은 이름·같은 도메인을 쓴다(§0).

#### (a) 현재 접미 없는 문자열 컬럼 전체

| 테이블 | 컬럼 | 현재 타입 | 출처 |
|--------|------|-----------|------|
| `tb_cm_user_m` | `password_hash` | `VARCHAR(255)` | table/V2 · 공통 설계 |
| `tb_cm_user_m` | `prev_password_hash` | `VARCHAR(255)` | table/V9 |
| `tb_cm_user_m` | `email` | `VARCHAR(100)` | table/V2 · 공통 설계 |
| `tb_cm_menu_m` | `menu_path` | `VARCHAR(300)` | table/V4 · 공통 설계 |
| `tb_cm_user_module_s` | `grant_reason` | `VARCHAR(200)` | table/V5 · 공통 설계 |
| `tb_cm_user_module_s` | `revoke_reason` | `VARCHAR(200)` | table/V5 · 공통 설계 |
| `tb_cm_audit_h` | `req_uri` | `VARCHAR(300)` | table/V6 · 공통 설계 |
| `tb_cm_audit_h` | `changed_cols` | `VARCHAR(500)` | table/V6 · 공통 설계 |
| `tb_cm_audit_h` | `reason` | `VARCHAR(200)` | table/V6 · 공통 설계 |
| `tb_cm_audit_h` | `ip_addr` | `VARCHAR(45)` | table/V6 · 공통 설계 |
| `tb_cm_audit_h` | `user_agent` | `VARCHAR(300)` | table/V6 · 공통 설계 |
| `tb_hp_inquiry_m` | `contact_tel` | `VARCHAR(20)` | table/V7 · 문의 설계 |
| `tb_hp_inquiry_m` | `email` | `VARCHAR(100)` | table/V7 · 문의 설계 |
| `tb_hp_inquiry_m` | `consent_ver` | `VARCHAR(20)` | table/V7 · 문의 설계 |
| `tb_erp_customer_m`(제안) | `hp_logo_alt` | `VARCHAR(100)` | CMS 설계 §2.3 |
| `schema_marker` | `note` | `TEXT` | table/V1 (Flyway 기준선) |

#### (b) 같은 뜻 이름 통일 (확정 · 2026-12-18)

| 같은 뜻 | 현재 이름 | 추천 | 이유 |
|---------|-----------|------|------|
| 경로(URI) | `menu_path`, `req_uri` | **`menu_uri`, `req_uri`** (도메인 `URI`) | 둘 다 같은 종류의 값(경로 문자열)이다. `_path`와 `_uri`를 섞지 않고 하나(`_uri`)로 맞춘다 |
| 사유 | `grant_reason`, `revoke_reason`, `reason` | **`grant_desc`, `revoke_desc`, `action_desc`** (접미 `_desc`, `VARCHAR(1000)`) | 사유는 자유 서술 설명이라 `_desc`와 뜻이 같다. 무접미 도메인을 하나 늘리는 대신 기존 접미 규칙에 넣는다. 감사의 `reason`은 무엇의 사유인지 드러나게 `action_desc` |
| 전화번호 | `contact_tel` (그리고 data-model의 `mobile_no`) | **`*_tel`** (도메인 `TEL`), 예 `contact_tel`, `mobile_tel` | `_no`는 채번번호 접미라 전화번호에 쓰면 혼동된다. 전화번호는 `_tel`로 끝나게 통일 |
| 이메일 | `email` (사용자·문의) | **`email`** (도메인 `EMAIL`) | 이미 같은 이름. 길이만 표준에 맞춘다 |
| 해시 | `password_hash`, `prev_password_hash` | **그대로** (도메인 `HASH`) | 이미 `_hash`로 통일 |
| 대체 텍스트 | `hp_logo_alt` | **`hp_logo_alt_nm`** (접미 `_nm`, `VARCHAR(100)`) | 화면 표시용 짧은 이름이라 `_nm`에 해당. 무접미 도메인을 늘리지 않는다 |

#### (c) 도메인 표 → §2.5로 통합 (확정 · 2026-12-18)

초안의 도메인 표(EMAIL 254, TEL 20, URI 300, IP 45, UA 300, HASH 255, VER 20, COLS 500)는 확정되어 §2.5 등록 표에 합쳤다. 새 무접미 컬럼은 §2.5에 먼저 등록한다.

#### (d) 등록안과 어긋나는 기존 컬럼 → 부록 A 반영 (2026-12-18)

| 테이블.컬럼 | 현재 | 확정 | 반영 |
|-------------|------|------|------|
| `tb_cm_user_m.email`, `tb_hp_inquiry_m.email` | `VARCHAR(100)` | `EMAIL` `VARCHAR(254)` | 부록 A.3 |
| `tb_cm_menu_m.menu_path` | `menu_path` | `menu_uri` | 부록 A.2 |
| `tb_cm_user_module_s.grant_reason`·`revoke_reason` | `VARCHAR(200)` | `grant_desc`·`revoke_desc` `VARCHAR(1000)` | 부록 A.2 |
| `tb_cm_audit_h.reason` | `VARCHAR(200)` | `action_desc` `VARCHAR(1000)` | 부록 A.2 |
| `tb_erp_customer_m`(제안) `hp_logo_alt` | `hp_logo_alt` | `hp_logo_alt_nm` (`_nm`, `VARCHAR(100)`) | CMS 설계 문서 반영(제안 테이블, SQL 영향 없음) |
| `schema_marker` (V1) | `id SMALLINT`, `applied_at TIMESTAMPTZ`, `note TEXT` | A안: 삭제(table/V1·data/V1 수정 + 로컬 DB 1회 초기화) | 부록 A.7 |

#### (e) 이 초안을 만들며 찾은 규칙 빈칸 → 해소 (2026-12-18)

- 언어 구분 위치: 「접미는 맨 끝」 규칙으로 확정(§2.0a). `work_en_nm`, `summary_en_desc`, `user_en_nm`으로 설계 문서·data-model 반영.
- seq 참조 컬럼: 접미 `_seq` 등록(§2.1).

---

## 3. 기본 컬럼 (모든 업무 테이블)

| 컬럼 | 한글 | 타입 | NULL | 설명 |
|------|------|------|------|------|
| `seq` | 일련번호 | `BIGINT GENERATED ALWAYS AS IDENTITY` | NOT NULL | **PK** |
| `reg_id` | 등록자아이디 | `VARCHAR(20)` | NOT NULL | 등록한 사용자의 `login_id` (Q-6) |
| `reg_dt` | 등록일시 | `TIMESTAMP` | NOT NULL | 기본 `CURRENT_TIMESTAMP`. KST 저장(§2.7) |
| `upd_id` | 수정자아이디 | `VARCHAR(20)` | NOT NULL | 등록 시 `reg_id`와 동일 |
| `upd_dt` | 수정일시 | `TIMESTAMP` | NOT NULL | 등록 시 `reg_dt`와 동일, 수정 시 갱신. KST 저장(§2.7) |

일시 기본 컬럼은 앱이 넣든 DB 기본값으로 들어가든 **KST(Asia/Seoul)** 시각이어야 한다(§2.7).

### 3.1 `use_yn` (논리삭제)

- 물리 DELETE 대신 `use_yn = 'N'`으로 중지한다.
- 마스터·상세·서브(연결)에 기본으로 둔다.
- **이력(`_h`) 테이블 규칙**: 이력은 추가만 하므로 모든 `_h` 테이블은 `use_yn`·`upd_id`·`upd_dt`를 두지 않는다(변조 방지). `seq`·`reg_id`·`reg_dt`는 둔다. 예 `tb_cm_audit_h`. (특정 테이블 예외가 아니라 성격 `_h`의 규칙이다 — §0)

### 3.2 기본값 권장

| 컬럼 | 기본 |
|------|------|
| `use_yn` | `'Y'` |
| `reg_dt` · `upd_dt` | `CURRENT_TIMESTAMP` |

---

## 4. 인덱스·제약 관례

1. PK는 항상 `seq`.
2. 업무 식별자(`login_id`, `group_cd`, `menu_cd`, `role_cd` 등)는 **UNIQUE**.
3. FK는 가능하면 업무키(`_id` / `_cd`)를 참조한다. (초안: `login_id` 참조)
4. 논리삭제 행이 UNIQUE에 걸려 재사용이 필요하면 **부분 UNIQUE**(`WHERE use_yn = 'Y'`)를 검토한다. 1차 초안은 단순 UNIQUE + `use_yn` 필터 조회.
5. 제약·인덱스 이름(현행 SQL 관례를 규칙으로 명시):

| 종류 | 형식 | 예 |
|------|------|----|
| 인덱스 | `ix_{테이블약어}_{컬럼…}` | `ix_cm_user_dept` |
| UNIQUE | `uk_{테이블약어}_{컬럼…}` | `uk_cm_user_login` |
| CHECK | `ck_{테이블약어}_{컬럼…}` | `ck_cm_user_use` |
| FK | `fk_{테이블약어}_{참조…}` | `fk_cm_user_role_role` |

**테이블약어** = 테이블명에서 `tb_`와 성격 접미(`_m`/`_d`/`_h`/`_s`)를 뺀 `{시스템}_{정보}`. 예 `tb_cm_user_role_s` → `cm_user_role`. 같은 정보의 마스터·상세가 함께 있어 구분이 필요할 때만 성격 접미를 남긴다(예 `cm_code_m`, `cm_code_d`).

---

## 5. 개인정보·비밀값

- 비밀번호는 **단방향 해시만** 저장. 평문·복호화 가능 암호 금지. 정책: **8자 이상**, **영문+특수문자+숫자** 필수(앱 검증).
- 주민등록번호는 **사용자 마스터에 두지 않는다** (사원·로그인 범위 밖; 개인 거래처 등 별도 영역).
- 감사 로그에는 개인정보 **값**을 넣지 않고, 컬럼명·행위·대상 키만 남긴다.
- 실제 비밀값·운영 DB 접속정보는 저장소에 올리지 않는다.

---

## 6. 용어 정리

| 용어 | 영문·컬럼 | 정의 |
|------|-----------|------|
| 시스템 구분 | `sys_cd` · `module_cd` | 공통코드 그룹 **`SYS_CD`** (`CM`·`GW`·`ERP`·`HP`). 메뉴 소속·모듈 할당이 **같은 코드**를 씀(§7) |
| 사용자(로그인) | `tb_cm_user_m`, `login_id` | 사내 시스템 로그인 주체. 홈페이지 문의자와 분리 |
| 로그인 아이디 | `login_id` | ID/PW 로그인의 ID. 최대 20자. UNIQUE |
| 비밀번호 정책 | (앱 검증) | **8자 이상**, **영문+특수문자+숫자** 각각 필수(확정) |
| 비밀번호 해시 | `password_hash` | argon2id(1순위) / bcrypt. 평문 금지. SQL·레포에 평문 금지 |
| 초기 비밀번호 변경 | `pw_init_yn` | 최초 발급·초기화 후 본인 변경 전 `Y` |
| 잠금 | `lock_yn` | 로그인 실패 누적 등으로 계정 잠금 |
| 사용여부 | `use_yn` | 논리삭제·사용 중지. `Y`/`N` |
| 상태 | `*_sts` | 상태 코드. `VARCHAR(20)`(`CD20`). 예 `quote_sts`. `_st`·`_stat` 금지 |
| 유형 | `*_tp` | 유형 분류 코드. `VARCHAR(20)`(`CD20`). 예 `file_tp` |
| 업무 키 | `*_key` | 로그인 아이디가 아닌 대상·업무 키. `VARCHAR(50)`. 예 `target_key` |
| 휴가·휴직·퇴사 | `leave` · `absence` · `resign` | 휴가만 `leave`. 휴직 `absence`, 퇴사 `resign` |
| 순서 | `*_ord` | 정렬·표시 순서. `INTEGER`. 예 `sort_ord` |
| 부서코드 | `dept_cd` | 조직 소속 코드. **1차: 코드만 보관**, 부서 마스터 FK는 조직 슬라이스에서 |
| 공통코드 그룹 | `group_cd` | 코드 묶음 식별자(`CD20`, 20자). 예 `ROLE_TP` |
| 공통코드 | `code_cd` | 그룹 내 코드 값(`CD20`, 20자. 값 권장 10자 이내) |
| 코드설명 | `code_desc` | 코드 부가 설명(`_desc`). NULL 허용. `code_nm`과 구분 |
| 메뉴 | `menu_cd` | 화면·기능 단위(`CD20`, 20자). 트리(`upper_menu_cd`) |
| 시스템 어드민 | `ADMIN` | IT·시스템 관리. **시스템 관리 메뉴 포함** 전 메뉴·기능 |
| 관리자(회사) | `MGR` | **회사 관리자 계층**(업무·조직). 시스템 어드민과 **다른 개념**. 시스템 관리 메뉴 제외 전권 |
| 관리팀 | `MGMT` | 관리팀 업무 역할. `MGR`(회사 관리자)와 다름 |
| 기타 역할 | `EXT`/`CONTR`/`EMP`/`LEADER` | 외주·계약·정직원·팀장. `SUPER`/`ADMIN_OP` 미사용 |
| 모듈 사용권한 | `module_cd` | 시스템 진입 할당(Q-131). 값은 **`SYS_CD`** 재참조(`ERP`/`GW` 등). `MODULE_TP`·`AUTH_MODULE` **폐기** |
| CRUD 여부 | `read_yn` 등 | 역할–메뉴별 조회·등록·수정·삭제 |
| 감사 로그 | `tb_cm_audit_h` | who / when / what / resource. 값 미저장 |
| 개인정보 접근 | `pi_yn` (감사) | 해당 행위가 개인정보 열람·해제인지 |
| 브랜드 (2026-12-18) | `brand_nm` | 수주사업을 부르는 이름. 사업명을 대신한다. 지금은 자유 입력(table/V10). 목록(코드)으로 관리하게 되면 `brand_cd`를 새 버전으로 추가 — 미확정 |
| 킥오프 일자 (2026-12-18) | `kickoff_date` | 수주사업 시작 기준일. 사업 시작일을 대신한다. 도메인 `DATE` |
| 마감일자 (2026-12-18) | `close_date` | 수주사업 종료 기준일. 나중에 넣고 언제든 고친다. 비어 있으면 매출 금액 집계에서 빠진다 |
| 프로젝트 분류 (2026-12-18, 이름 확정 2026-12-19) | `project_cls1_tp` · `project_cls2_tp` | 2단계 분류. 1단계 국내(`DOM`)·해외(`OVS`), 2단계 VMD(`VMD`)·건축(`ARCH`)·전시(`EXHIB`). 허용 조합은 국내-VMD·국내-건축·해외-VMD·해외-전시(서버 검사). 분류 값이라 `_tp`(§2.1 판단 기준), 정보 단어는 `proj`가 아닌 `project`. **일반/건축**은 2단계 분류에서 구한다(건축 = 건축, 나머지 = 일반) |
| 세금신고 분류 (2026-12-19) | `tax_cls1_tp` · `tax_cls2_tp` | 견적의 세금신고 분류. 프로젝트 분류와 같은 2단계 값(`PROJECT_CLS1_TP`·`PROJECT_CLS2_TP`)을 검수완료 때 복사한다. 둘 다 채우거나 둘 다 비운다 |
| 통합 견적 (2026-12-18, 조건 변경 2026-12-19) | `quote_tp` · `tb_erp_quote_merge_s` | 같은 고객사의 담당완료(팀장 확인 요청) 이후 견적 2건 이상을 묶어 만든 새 견적(`quote_tp = MERGE`). 원 견적 연결은 `merge_quote_no`·`origin_quote_no` |
| 담당자 · 팀장 (2026-12-19) | `charge_id` · `leader_id` | 프로젝트 담당자(`tb_erp_project_m.charge_id`), 사업 팀장(`tb_erp_business_m.leader_id`, 사업 등록자)의 `login_id`. 팀장은 역할 `LEADER`와 같은 말을 쓴다 |
| 마진 (2026-12-19) | `margin_rt` · `margin_amt` · `tb_erp_quote_margin_h` | 견적 전체 마진율(0~100 기준 퍼센트)과 마진 금액. 매출 라인과 따로 관리하고, 바뀔 때마다 마진 이력에 남긴다. 절삭·입력자는 미확정 |
| 업태 · 종목 (2026-12-19) | `biz_cond_nm` · `biz_line_nm` | 거래처 사업자등록증의 업태·종목(세금계산서용). `_nm` `VARCHAR(100)` |
| 우편번호 (2026-12-19) | `zip_cd` | 국가기초구역번호(숫자만). 구역을 식별하는 코드라 `_cd`(§2.1). `_no`(채번번호)를 쓰지 않는다 |

---

## 7. 시스템 코드 (`SYS_CD`만 · 확정)

공통코드 그룹은 **`SYS_CD` 단 하나**. `tb_cm_menu_m.sys_cd` · `tb_cm_user_module_s.module_cd`가 **같은 상세 코드**를 쓴다.
(구칭 `SYS` → **`SYS_CD`로 변경** — SQL·앱 예약어·식별자 혼동 방지. 컬럼명 `sys_cd`는 그대로.)

**의도**: 메뉴가 속한 시스템(`sys_cd`)과 사용자가 진입할 수 있는 시스템(`module_cd`)을 같은 코드로 맞춰, 「모듈 권한이 있는 시스템의 메뉴만 보인다」를 코드 비교 한 번으로 판단하게 한다.

| code_cd | 의미 | 테이블 접두 | 모듈 할당 시드(초안) |
|---------|------|-------------|----------------------|
| `CM` | 공통(로그인·코드·메뉴·권한·감사) | `tb_cm_` | 보통 미할당(시스템 관리 메뉴는 역할로) |
| `GW` | 그룹웨어 | `tb_gw_` | 할당 대상 |
| `ERP` | ERP | `tb_erp_` | 할당 대상 |
| `HP` | 홈페이지(공개·CMS 관련) | `tb_hp_` | 추후 필요 시 같은 `SYS_CD`로 |

**폐기 (만들지 않음)**: `MODULE_TP` · `AUTH_MODULE` 및 이와 동일한 목적의 모듈 전용 그룹.

---

## 8. 공통코드 그룹 — GoldTree 수용·보류 (2026-12-17)

시드 SQL은 슬라이스·합의 후 넣는다. 그룹명(`group_cd`)은 20자 이내(§2.2).

### 8.1 수용 (확정)

| group_cd | 그룹명 | 상세(code_cd) | 상태 | 사용처·비고 |
|----------|--------|---------------|------|-------------|
| **`YN_CD`** | 여부 | `Y` · `N`만 | **수용** | 모든 `_yn`. 구칭 `YN` 폐기. `USE_YN` 등 컬럼별 그룹 금지 |
| **`SYS_CD`** | 시스템 구분 | `CM`/`GW`/`ERP`/`HP` | **수용** | `sys_cd` · `module_cd` 재참조. 구칭 `SYS` 폐기 |
| **`EMP_TP`** | 사원종류 | `E`/`C`/`X` (초안) | **수용** | 구 초안명 `EMP_KIND` → **`EMP_TP`**. 사원 마스터는 Out of scope이나 코드 그룹은 공통 |
| **`ROLE_TP`** | 역할 유형 | `ADMIN`/`MGR`/`EXT`/`CONTR`/`EMP`/`LEADER`/`MGMT` (초안) | **수용** | `tb_cm_role_m.role_cd`와 축 맞춤 |
| **`LANG_TP`** | 언어 | `KO`/`EN`(홈페이지 문의 제안) | **수용** | 다국어·표시 언어. 홈페이지 문의는 `KO`/`EN` 시드(data/V3). 추가 로케일은 추후 |

### 8.2 수용 · 업무 슬라이스 시드 후보

| group_cd | 그룹명 | 상세 | 상태 | 비고 |
|----------|--------|------|------|------|
| **`QUOTE_STS`** | 견적 상태 | `WRITING` 작성중 · `CHG_DONE` 담당완료(팀장 확인 요청) · `LDR_DONE` 팀장완료 · `SUPPL_REQ` 보완요청 · `INSPECTED` 검수완료 | **수용** · 시드 data/V5 (2026-12-19) | `tb_erp_quote_m.quote_sts`, `tb_erp_quote_h.quote_sts`·`prev_quote_sts` |
| **`QUOTE_TP`** | 견적 유형 | `PROJECT` 프로젝트 견적 · `MERGE` 통합 견적 | **수용** · 시드 data/V5 (2026-12-19) | `tb_erp_quote_m.quote_tp` |
| **`SUPPL_TP`** | 보완요청 유형 | `SUPPL` 보완 · `RECLASS` 분류 재작성 | **수용** · 시드 data/V5 (2026-12-19) | `tb_erp_quote_h.suppl_tp` |
| **`LINE_TP`** | 라인 구분 | `PURCHASE` 매입 · `SALES` 매출 | **수용** · 시드 data/V5 (2026-12-19) | `tb_erp_quote_line_d.line_tp` |
| **`PROJECT_CLS1_TP`** | 프로젝트 분류 1단계 | `DOM` 국내 · `OVS` 해외 | **수용** · 시드 data/V5 (2026-12-19) | `tb_erp_project_m.project_cls1_tp`, `tb_erp_quote_m.tax_cls1_tp` |
| **`PROJECT_CLS2_TP`** | 프로젝트 분류 2단계 | `VMD` · `ARCH` 건축 · `EXHIB` 전시 | **수용** · 시드 data/V5 (2026-12-19) | `tb_erp_project_m.project_cls2_tp`, `tb_erp_quote_m.tax_cls2_tp`. 허용 조합 DOM-VMD·DOM-ARCH·OVS-VMD·OVS-EXHIB(서버 검사). 일반/건축은 저장하지 않고 구한다(`ARCH` = 건축, 나머지 = 일반) |
| **`CUSTOMER_TP`** | 거래처 유형 | `B` 사업자 · `P` 개인 | **수용** · 시드 data/V5 (2026-12-19) | `tb_erp_customer_m.customer_tp` |
| **`APPR_STS`** | 결재 상태 | 업무 슬라이스에서 확정 | **수용** · 시드는 결재 슬라이스 | 공통 테이블 PR에는 INSERT 하지 않음 |
| **`INQ_STS`** | 문의 처리상태 | `REQ`/`RECV`/`REPLY`/`HOLD` | **수용** · 홈페이지 문의 슬라이스 시드 | `tb_hp_inquiry_m.inquiry_sts`. 요청·접수·회신·보류 |
| **`INQ_TP`** | 문의 유형 | `VMD`/`POPUP`/`EXHIB`/`GRAPHIC`/`VIDEO`/`ETC` | **수용** · 홈페이지 문의 슬라이스 시드 | contact 폼 유형. 설계서 참조 |

### 8.3 보류 (미확정 · 재검토 후 결정)

| group_cd | 그룹명 | 상태 | 비고 |
|----------|--------|------|------|
| **`MENU_TP`** | 메뉴 유형 | **보류** | 재검토 후 채택·폐기·이름 결정. 지금은 시드·스키마에 묶지 않음 |
| **`AUDIT_TP`** | 감사 유형 | **보류** | 재검토 후 결정. `action_cd` 상세 후보는 §9에 두되 그룹명은 미고정 |

### 8.4 폐기·비수용

| group_cd | 처리 |
|----------|------|
| `MODULE_TP` · `AUTH_MODULE` | **폐기** — 모듈은 `SYS_CD`만 |
| `YN` · `SYS` | **폐기** — `YN_CD` · `SYS_CD`로 변경 |
| `USE_YN` · `LOCK_YN` · `PW_INIT_YN` | **금지** — 여부용 그룹 추가 금지 |
| `EMP_KIND` | 초안명 — **`EMP_TP`**로 대체(수용) |
| `USER_STATUS` · `AUDIT_RESULT` · `AUDIT_ACTION` | 이번 수용 목록 **밖** 또는 `AUDIT_TP`와 함께 **보류·재검토**. (`group_cd` 20자 변경으로 길이 문제는 없음, §2.2) |

### 8.5 시드 추천 메모 (차기 시드 SQL)

- **여부 (`YN_CD`)** — `group_nm='여부'`; 상세 (`Y`,`예`), (`N`,`아니오`).
- **시스템 (`SYS_CD`)** — 상세 CM/GW/ERP/HP. `module_cd` 시드는 동일 값.
- **사원·역할·언어 (`EMP_TP` · `ROLE_TP` · `LANG_TP`)** — 상세 초안은 위 표. SQL INSERT는 합의 후.
- **`QUOTE_STS` · `APPR_STS`** — **업무 슬라이스에서만** 시드.
- **`INQ_STS` · `INQ_TP` · `LANG_TP`(KO/EN)** — 홈페이지 문의 시드(data/V2).
- **`MENU_TP` · `AUDIT_TP`** — **보류**. 재검토 전까지 시드·강제 참조 금지.

직급·직책·부서 목록은 **미수령**. 사원관리 범위와 함께 이후에 시드한다.

---

## 9. 감사 행위 코드 (초기 목록 · 그룹명 보류)

| code_cd | 의미 |
|---------|------|
| `LOGIN` | 로그인 성공 |
| `LOGIN_FAIL` | 로그인 실패 |
| `LOGOUT` | 로그아웃 |
| `VIEW_PI` | 개인정보 조회 |
| `UNMASK` | 마스킹 해제 |
| `DOWNLOAD` | 다운로드 |
| `CREATE` / `UPDATE` / `DELETE` | 생성·수정·삭제(값 미기록) |
| `PERM_CHG` | 권한 변경·회수 |
| `PW_RESET` | 비밀번호 초기화 |
| `ACCT_LOCK` | 계정 잠금 |

결과: `SUCCESS` · `FAIL` · `DENIED`.

---

## 10. 기존 문서와의 정리

| 이전(제안·초안) | 본 규칙(옵션 1) |
|-----------------|-----------------|
| `tb_user` | `tb_cm_user_m` |
| `tb_code_group` / `tb_code` | `tb_cm_code_m` / `tb_cm_code_d` |
| (메뉴 미정) | `tb_cm_menu_m` |
| (역할 미정) / `tb_user_module_auth` | `tb_cm_role_m` + `tb_cm_role_menu_s` + `tb_cm_user_role_s` + `tb_cm_user_module_s` |
| `tb_audit_log` | `tb_cm_audit_h` |
| 공통 테이블을 `tb_`만 사용 | 공통도 `tb_cm_…` |
| `_cd` `CHAR(10)` · `_yn` `CHAR(1)` (2026-12-17 초안) | `_cd` `VARCHAR(20)` · `_yn` `VARCHAR(1)` (§2.0·§2.2, 2026-12-18) |
| 기획서 「코드성 컬럼은 모두 10자리」(2026-12-11, `data-model.md` §1.1-1) | **`_cd` 전체 `VARCHAR(20)`으로 대체**. 값은 권장 10자 이내 (§2.2, 2026-12-18) |
| `data-model.md` §1.3 이름·타입 규칙, 상태 플래그 2자리, 일자 `CHAR(8)`/`CHAR(10)` | 본 문서 §1·§2 (`_sts`, 일자 `DATE`) |
| 상태 접미 `_st`, 공통코드 `QUOTE_ST`·`APPR_ST`·`INQ_ST` (2026-12-17) | `_sts`, `QUOTE_STS`·`APPR_STS`·`INQ_STS` (§2.1, 2026-12-18) |
| 일반 키에 `_id` (예 `target_id`) | `_key` (예 `target_key`). `_id`는 로그인 아이디만 (§2.1) |
| `db-glossary-domains.md` | 본 문서 §2(도메인) · §6(용어) · §7(`SYS_CD`) · §8(공통코드 그룹) · §9(감사 행위 코드) |

`data-model.md`의 사원 32컬럼·부서·휴가 등은 **사원관리/업무 테이블**로 남기며, 공통 테이블 산출물의 Out of scope다. 로그인용 사용자 마스터는 최소 컬럼만 둔다. 해당 테이블을 구현할 때 본 규칙으로 이름·타입을 맞춘다.

---

## 11. 미확정

없음. (공통코드 그룹 중 보류된 `MENU_TP`·`AUDIT_TP`는 §8.3 그대로 — 명명 규칙과 별개.)

### 11.1 결정 기록

| 일자 | 항목 | 결정 |
|------|------|------|
| 2026-12-18 | 문자열 타입 | VARCHAR 기준, CHAR 사용 안 함 (§2.0) |
| 2026-12-18 | 시간 기준 | 일자·일시 등 시간 항목은 **KST(Asia/Seoul)** 기준. `TIMESTAMP` without time zone에 KST 벽시계 시각 저장. 이전 미확정 항목(DB 세션 TZ·`TIMESTAMPTZ` 전환, UTC·DB 기본값 혼재)을 이 결정으로 닫음 (§2.7) |
| 2026-12-18 | 공통코드 그룹 코드 길이 | `group_cd` `VARCHAR(20)`. `HP_FIELD_TP`(11자) 길이 문제 해소 → 아래 「코드 길이 통일」로 흡수 |
| 2026-12-18 | 메뉴 코드 길이 | `menu_cd`·`upper_menu_cd` `VARCHAR(20)`. `GW_APPR_TPL`·`GW_BOARD_CFG`·`GW_ASSET_TP`·`CM_MAIL_CHK` 길이 문제 해소 → 아래 「코드 길이 통일」로 흡수 |
| 2026-12-18 | 코드 길이 통일 | **모든 `_cd`를 `VARCHAR(20)`(도메인 `CD20`)으로 통일**. `group_cd`·`menu_cd` 20자 예외는 일반 규칙으로 합침. 값은 권장 10자 이내. 기획서 「코드성 컬럼 10자리」(2026-12-11) 대체 (§2.2·§10) |
| 2026-12-18 | 상태 접미 | `_st` → **`_sts`**(도메인 `CD20`). `_st`·`_stat` 금지(상태·스타일·통계 혼동). 공통코드 `QUOTE_ST`·`APPR_ST`·`INQ_ST` → `QUOTE_STS`·`APPR_STS`·`INQ_STS` (§2.1·§8) |
| 2026-12-18 | 일시·일자 접미 | `_dt` = 일시(`TIMESTAMP`), `_date` = 일자(`DATE`) 유지. **`DATE` 컬럼은 반드시 `_date`** — 규칙·리뷰 점검 항목 (§2.1·§2.8) |
| 2026-12-18 | 테이블 성격 | 헤더-라인은 헤더 `_m`, 라인 `_d`. `_h`는 이력(append)만. `_d`=한 마스터에 종속된 행, `_s`=두 마스터를 잇는 연결·할당 행 (§1.1) |
| 2026-12-18 | 순서 접미 | `_ord`는 정렬·표시 순서에만(`sort_ord`, `disp_ord`). 주문·수주 뜻으로 `order`/`ord` 금지 (§2.1) |
| 2026-12-18 | 휴가·휴직·퇴사 | 단어 사전에 휴직 `absence`, 퇴사 `resign` 추가. `leave`는 휴가만 (§1.3) |
| 2026-12-18 | 아이디·키 | `_id`는 로그인 아이디(`LOGIN_ID`)에만. 일반 대상·업무 키는 **`_key`**(도메인 `KEY50` `VARCHAR(50)`) (§2.1·§2.5) |
| 2026-12-18 | 설명 보강 | `_rt` 유지 + 저장 범위 주석 필수 / `_cnt`는 건수만(내용은 `_desc`) / 단독 `desc` 금지, 정렬 방향을 `_desc`로 표현 금지 / `_cd` vs `_tp` 판단 기준 / `module_cd`·`sys_cd` 같은 `SYS_CD` 값을 쓰는 의도 (§2.1·§7) |
| 2026-12-18 | 코드 도메인 일원화 | **`_tp`·`_sts`도 `VARCHAR(20)`**. `_cd`·`_tp`·`_sts`는 코드 도메인 `CD20` 하나(별도 도메인 `STS10`·`TP10` 없음). 이전 미확정 「`_sts`·`_tp` 길이」를 닫음 (§2.1·§2.2) |
| 2026-12-18 | 원칙 | **규칙에 예외를 두지 않는다**(유지보수 난이도). 맞지 않는 기존 스키마는 새 Flyway 버전으로 고친다 (§0) |
| 2026-12-18 | 채번 테이블 | 채번은 **공통 채번 테이블 하나**로 통합(문의 접수번호·사번·자산번호·견적번호 등). 업무별 `*_no_seq` 테이블을 만들지 않음. 이전 미확정 「채번 카운터 테이블」을 닫음 (§12) |
| 2026-12-18 | 감사 결과 컬럼 | `tb_cm_audit_h.result_cd` **유지**(결과 코드이며 상태 아님) |
| 2026-12-18 | 감사 로그 기본 컬럼 | `reg_id` **NOT NULL**. 로그인 전 행위는 고정값 **`ANONYMOUS`**로 기록. `log_dt` **제거**, `reg_dt`로 통일 (부록 A.4) |
| 2026-12-18 | 긴 본문 | 접미 **`_cont`** = **`VARCHAR(4000)`**(도메인 `CONT4000`). `TEXT`는 쓰지 않음. 이전 미확정 「긴 본문 타입」을 닫음 (§2.1·§2.4) |
| 2026-12-18 | 접미 위치 | 도메인 접미는 **컬럼 이름 맨 끝**. 언어 구분 등 수식어는 접미 앞(`work_en_nm`, `summary_en_desc`, `user_en_nm`) (§2.0a) |
| 2026-12-18 | `_seq` 접미 | 다른 테이블의 `seq`(PK)를 참조하는 컬럼, `BIGINT`. 참조 대상에 업무 키가 없을 때만. 단독 `seq`는 자기 PK 전용 (§2.1) |
| 2026-12-18 | 채번 테이블 컬럼·금지어 | 채번 구분 컬럼은 유형 분류이므로 `numbering_tp`(초안). `seq`는 정보 구간 금지어(PK·`_seq`·SEQUENCE 혼동) (§1.3·§12) |
| 2026-12-18 | 같은 뜻 이름 통일 | 경로 `_uri`(`menu_path`→`menu_uri`), 사유 `_desc` `VARCHAR(1000)`(`grant_reason`→`grant_desc`, `revoke_reason`→`revoke_desc`, 감사 `reason`→`action_desc`), 전화번호 `_tel`(`mobile_no`→`mobile_tel`, `contact_tel` 유지) (§2.9 (b)) |
| 2026-12-18 | 무접미 도메인 길이 | EMAIL 254, TEL 20, URI 300, IP 45, UA 300, HASH 255, VER 20, COLS 500 (§2.5) |
| 2026-12-18 | 도메인 등록제 | 새 무접미 컬럼은 §2.5 등록 표에 먼저 등록. §2.5와 §2.9 도메인 표 통합 |
| 2026-12-18 | 공통 채번 테이블 이름 | 정보 구간 `numbering`(금지어 `seq`·`no_seq`·`numb`) 등록, 테이블 `tb_cm_numbering_m`, 컬럼 `numbering_tp`·`sub_tp`, 공통코드 그룹 `NUMBERING_TP` (§1.3·§12) |
| 2026-12-18 | `_nm` 유지 | `_nm`은 명칭(이름) 전용으로 유지. 인원·건수는 `_cnt` |
| 2026-12-18 | 대체 텍스트 | `hp_logo_alt` → `hp_logo_alt_nm`(`_nm`, `VARCHAR(100)`). CMS 설계 반영 |
| 2026-12-18 | `schema_marker` | **A안**: 운영·공유 DB가 없는 지금 table/V1·data/V1을 수정해 `schema_marker`를 없애고 로컬 DB를 1회 초기화한다. 작업 원칙 4(적용된 마이그레이션 수정 금지)의 **1회성 예외**이며, 운영 DB 생성 이후에는 불가. 실제 SQL 수정은 규칙 확정 후 스키마 작업 때 (부록 A.7) |
| 2026-12-18 | 전화번호 잔여 | `tel_no` → `rep_tel`(대표 전화), `ext_no` → `ext_tel`(내선). data-model 반영 |
| 2026-12-18 | 규칙 확정 | 본 문서 상태를 **확정**으로 바꾼다. §11 미확정 없음 |
| 2026-12-19 | 첨부파일 등록 | 도메인 `FILE_EXT`(`file_ext`)·`FILE_PATH`(`file_path`, §2.5)·`FILE_SIZE`(`file_size`, §2.6), `HASH`에 `file_hash`(SHA-256) 용도 추가. 테이블 `tb_cm_file_m`·`tb_hp_inquiry_file_s`(table/V9, 의도 `docs/intent/homepage-attachment.md`) |
| 2026-12-18 | 스키마 적용 방식 | 처음 SQL(table/V1~, data/V1~)을 최종 규칙대로 재작성하고 로컬 DB를 1회 초기화한다. 운영 DB 생성 전 1회성 예외 |
| 2026-12-19 | 견적 슬라이스 등록 | 단어 `merge`(§1.3), 도메인 `ADDR`(`base_addr`·`detail_addr`, §2.5), 공통코드 그룹 `QUOTE_STS` 값·`QUOTE_TP`·`SUPPL_TP`·`LINE_TP`·`PROJECT_CLS1_TP`·`PROJECT_CLS2_TP`·`CUSTOMER_TP`(§8.2), §6 예정 컬럼 이름 확정(`project_cls1_tp`·`project_cls2_tp` 등). table/V10·data/V7 (의도 `docs/intent/quote-design-contract.md`) |
| 2026-12-19 | 견적 설계 결정 반영 | 단어 `margin`(§1.3), §6 `margin_amt`(`offer_amt` 대신)·`tax_cls1_tp`·`tax_cls2_tp`·업태·종목·우편번호, `QUOTE_STS` `SUPPL` → `SUPPL_REQ`(보완요청 유형 `SUPPL_TP.SUPPL`과 혼동 방지), `PROJECT_CLS2_TP` 값을 `VMD`·`ARCH`·`EXHIB`로, 견적 프로젝트 부분 UNIQUE(§4 4번). 근거 `docs/decisions.md` 2026-12-19 견적 설계 |
| 2026-12-19 | `_no` 정의 보완 | `_no`에 외부 기관이 발급한 등록번호(사업자등록번호)를 포함. `biz_reg_no` 유지 (§2.1, `decisions.md` D-NAME-12) |

---

## 12. 공통 채번 테이블 (확정 · 2026-12-18)

채번(업무 번호 발급)은 **공통 테이블 하나**로 한다(§11.1). 업무마다 채번 테이블을 만들지 않는다. 대상: 문의 접수번호, 사번, 자산번호, 견적번호 등.

테이블: **`tb_cm_numbering_m`** (정보 구간 `numbering`, §1.3)

| 컬럼 | 한글 | 타입 | NULL | 설명 |
|------------|------|------|------|------|
| `seq` | 일련번호 | `BIGINT GENERATED ALWAYS AS IDENTITY` | NOT NULL | PK |
| `numbering_tp` | 채번유형 | `VARCHAR(20)` | NOT NULL | 어떤 번호인지. 예 `INQ`(문의 접수번호), `EMP`(사번), `ASSET`(자산번호), `QUOTE`(견적번호). 값은 공통코드 그룹 **`NUMBERING_TP`** |
| `sub_tp` | 세부유형 | `VARCHAR(20)` | NOT NULL | 같은 번호 안의 세부 구분. 예 사번의 사원종류(`E`/`C`/`X`), 자산 유형 접두어. 없으면 `-` (UNIQUE에 NULL을 넣지 않기 위함) |
| `base_date` | 기준일자 | `DATE` | NOT NULL | 번호가 다시 1부터 시작하는 기간의 시작일(KST). 일자별 채번은 그 날, 연도별 채번은 그 해 1월 1일 |
| `issue_cnt` | 발급건수 | `INTEGER` | NOT NULL | 이 기간에 마지막으로 발급한 순번. 기본 0. CHECK ≥ 0 |
| `use_yn` · `reg_id` · `reg_dt` · `upd_id` · `upd_dt` | 기본 컬럼 | §3 | NOT NULL | §3 |

- UNIQUE: (`numbering_tp`, `sub_tp`, `base_date`).
- 발급: 업무 저장과 **같은 트랜잭션**에서 `INSERT … ON CONFLICT (numbering_tp, sub_tp, base_date) DO UPDATE SET issue_cnt = issue_cnt + 1, upd_id = :login_id, upd_dt = CURRENT_TIMESTAMP RETURNING issue_cnt`. 행 잠금으로 동시 발급이 직렬화되고, 업무 저장이 롤백되면 번호 증가도 롤백된다.
- 번호 문자열(예 `INQ-20261218-0001`, `E26001`)의 형식은 업무별 문서에서 정하고, 결과는 업무 테이블의 `_no` 컬럼(`VARCHAR(20)`)에 저장한다.
- 순번 상한(예 사번 3자리 999)은 업무 규칙으로 앱에서 검사한다.

| 이관 대상 | 기존(제안·현행) | 공통 테이블 값 |
|-----------|-----------------|----------------|
| 문의 접수번호 | `tb_hp_inquiry_no_seq`(table/V8, 적용됨) `base_dt`·`last_no` | `numbering_tp='INQ'`, `sub_tp='-'`, `base_date`=접수일 |
| 사번 | `tb_gw_emp_no_seq`(data-model §7.1.2, 제안) `emp_kind_cd`·`yy` | `numbering_tp='EMP'`, `sub_tp`=사원종류, `base_date`=입사 연도 1월 1일 |
| 자산번호 | `tb_gw_asset_no_seq`(data-model §7.19, 제안) `no_prefix`·`yy` | `numbering_tp='ASSET'`, `sub_tp`=유형 접두어, `base_date`=구입 연도 1월 1일 |

---

## 부록 A. 현행 스키마 비준수 목록 → 2026-12-18 반영 완료

> 아래 항목은 「새 버전 추가」 대신 초기 SQL 재작성(운영 DB 전 1회성 예외, `docs/db-migration.md`)으로 모두 반영했다. 표의 「현재」는 재작성 전 상태다.

대상: `common/src/main/resources/db/migration/table/V1`~`V9`, `data/V1`~`V4` (2026-12-18 기준). 적용된 파일은 고치지 않고 **새 table·data 버전**에서 `ALTER`·`UPDATE`한다. `V1__baseline.sql`의 `schema_marker`는 Flyway 기준선용이라 대상에서 뺀다. 아래 「현재」 열은 지금 SQL의 이름이다.

### A.1 `CHAR` → `VARCHAR` (§2.0·§2.2)

| 테이블 | `_cd` `CHAR(10)` → `VARCHAR(20)` | `_tp`·`_sts` `CHAR(10)` → `VARCHAR(20)` | `CHAR(1)` → `VARCHAR(1)` |
|--------|----------------------------------|----------------------------------------|--------------------------|
| `tb_cm_user_m` (V2) | `dept_cd` | — | `pw_init_yn`, `lock_yn`, `use_yn` |
| `tb_cm_code_m` (V3) | `group_cd` | — | `use_yn` |
| `tb_cm_code_d` (V3) | `group_cd`(FK), `code_cd` | — | `use_yn` |
| `tb_cm_menu_m` (V4) | `menu_cd`, `upper_menu_cd`(자기참조 FK), `sys_cd` | — | `use_yn` |
| `tb_cm_role_m` (V5) | `role_cd` | — | `use_yn` |
| `tb_cm_role_menu_s` (V5) | `role_cd`(FK), `menu_cd`(FK) | — | `read_yn`, `create_yn`, `update_yn`, `delete_yn`, `use_yn` |
| `tb_cm_user_role_s` (V5) | `role_cd`(FK) | — | `use_yn` |
| `tb_cm_user_module_s` (V5) | `module_cd` | — | `use_yn` |
| `tb_cm_audit_h` (V6) | `action_cd`, `menu_cd`, `result_cd` | `target_type_cd`(→ `target_tp`, A.2) | `pi_yn` |
| `tb_hp_inquiry_m` (V7) | — | `lang_tp`, `inquiry_tp`, `inquiry_st`(→ `inquiry_sts`, A.2) | `consent_yn`, `pi_del_yn`, `use_yn` |

`_cd`·`_tp`·`_sts`는 모두 코드 도메인 `CD20`(`VARCHAR(20)`)으로 바꾼다(§2.2).

FK로 묶인 컬럼은 참조·피참조를 **같은 버전에서 함께** 바꾼다: `tb_cm_code_m.group_cd` ↔ `tb_cm_code_d.group_cd` / `tb_cm_menu_m.menu_cd` ↔ `upper_menu_cd`·`tb_cm_role_menu_s.menu_cd` (그리고 `tb_cm_audit_h.menu_cd`) / `tb_cm_role_m.role_cd` ↔ `tb_cm_role_menu_s.role_cd`·`tb_cm_user_role_s.role_cd`. 앱의 `CHAR` 패딩 trim 처리(예 `HpInquiry`의 `trim()`)가 있으면 함께 정리한다.

### A.2 접미·이름

| 대상 | 현재 | 규칙 | 조치 |
|------|------|------|------|
| `tb_cm_audit_h.target_type_cd` | 유형인데 `_cd` | `_tp` (§2.1) | `target_tp`로 이름 변경 |
| `tb_cm_audit_h.target_id` | 로그인 아이디가 아닌 키에 `_id` | `_key` (§2.1) | `target_key`로 이름 변경(`VARCHAR(50)` = `KEY50` 그대로) |
| `tb_hp_inquiry_m.inquiry_st` | `_st` | `_sts` (§2.1) | 컬럼 `inquiry_sts`로 이름 변경, 인덱스 `ix_hp_inquiry_st` → `ix_hp_inquiry_sts`, 컬럼 주석 갱신 (새 table 버전) |
| 공통코드 `INQ_ST` (data/V3) | 그룹 `INQ_ST` | `INQ_STS` (§8) | 새 data 버전에서 `tb_cm_code_m`·`tb_cm_code_d`(FK)의 `group_cd`를 함께 `INQ_STS`로 이동 |
| `tb_cm_code_m` 테이블 주석 (table/V3) | `QUOTE_ST·APPR_ST` | `QUOTE_STS·APPR_STS` | 새 table 버전에서 `COMMENT ON TABLE` 갱신 |
| `tb_hp_inquiry_m.expire_dt` | `DATE`인데 `_dt` | 일자는 `_date` | `expire_date`로 이름 변경 |
| `tb_hp_inquiry_no_seq` (테이블, table/V8) | 업무별 채번 테이블(성격 `_seq`, `base_dt`·`last_no`) | 공통 채번 테이블 (§12) | **공통 채번 테이블로 이관**: 새 table 버전에서 공통 테이블 생성 → 새 data 버전에서 카운터 값 이관(`numbering_tp='INQ'`, `sub_tp='-'`, `base_date=base_dt`, `issue_cnt=last_no`) → `tb_hp_inquiry_no_seq` 삭제. `InquiryNoGenerator`·테스트 수정. API 영향 없음 |
| 코드 `HpInquiry.java` 79–80·125·155행 | `inquiry_st`, `inquirySt`, `getInquirySt()` | `inquiry_sts` | 컬럼 매핑·필드·getter 이름 변경 |
| 테스트 `InquiryApiTest.java` 118행 | `getInquirySt()` | — | getter 이름 변경에 맞춤 |
| `docs/decisions.md` D-INQ-8 | `INQ_ST` | `INQ_STS` | 결정 문서 갱신 |
| 날짜 컬럼 리네임에 따른 코드 | `expire_dt`·`base_dt` 사용처 | — | 엔티티·쿼리 이름 변경(`base_dt`는 공통 채번 이관으로 사라짐) |
| `tb_cm_menu_m.menu_path` | 경로에 `_path` | `_uri` (§2.5) | `menu_uri`로 이름 변경(`VARCHAR(300)` 그대로). 엔티티·메뉴 API 매핑 수정 |
| `tb_cm_user_module_s.grant_reason`·`revoke_reason` | 사유 무접미 `VARCHAR(200)` | `_desc` `VARCHAR(1000)` (§2.4) | `grant_desc`·`revoke_desc`로 이름 변경 + 길이 늘림(손실 없음) |
| `tb_cm_audit_h.reason` | 무접미 `VARCHAR(200)` | `_desc` `VARCHAR(1000)` | `action_desc`로 이름 변경 + 길이 늘림. `AuditLogger` 수정 |

### A.3 도메인 길이·타입

| 테이블.컬럼 | 현재 | 규칙 | 조치 |
|-------------|------|------|------|
| `tb_cm_menu_m.menu_nm` | `VARCHAR(100)` | 메뉴명 `NM200` | `VARCHAR(200)` |
| `tb_cm_user_m.email`, `tb_hp_inquiry_m.email` | `VARCHAR(100)` | `EMAIL` `VARCHAR(254)` (§2.5) | `VARCHAR(254)`로 늘림(손실 없음). 엔티티 `length`·API `maxLength` 100 검토 |
| `tb_hp_inquiry_m.budget_desc` | `VARCHAR(100)` | `_desc` `VARCHAR(1000)` | `VARCHAR(1000)`으로 변경(늘리는 쪽, 손실 없음). `HpInquiry` `length` 100 → 1000. API `maxLength` 100은 그대로 두거나 1000으로 늘림(선택) |
| `tb_hp_inquiry_m.hope_desc` | `VARCHAR(200)` | `_desc` `VARCHAR(1000)` | `VARCHAR(1000)`으로 변경(손실 없음). `HpInquiry` `length` 200 → 1000. API `maxLength` 200은 그대로 두거나 늘림(선택) |
| `tb_hp_inquiry_m.inquiry_desc` | `VARCHAR(2000)` NOT NULL | 긴 본문 `_cont` `VARCHAR(4000)` | 컬럼 이름 `inquiry_cont`로 변경 + `VARCHAR(4000)`(늘리는 쪽, 손실 없음). `HpInquiry` `@Column(name)`·`length` 변경. **API 영향**: 요청 필드명 `inquiryDesc`(`homepage-inquiry.openapi.yaml` 114·155행)는 DB 컬럼과 별개라 바꾸지 않아도 동작한다 — 2026-12-19 `inquiryCont`로 바꾸고 `maxLength`를 4000으로 맞췄다(D-NAME-11). 컬럼 주석 "DESC 도메인 확장(2000)" 삭제 |

(`tb_cm_audit_h.target_id` 길이 도메인 문제는 `_key`(`KEY50`) 도입으로 해소 — A.2.)

### A.4 기본 컬럼 (§3)

| 테이블 | 누락·차이 | 조치 |
|--------|-----------|------|
| `tb_hp_inquiry_no_seq` (V8) | `seq`, `reg_id`, `upd_id`, `use_yn` 없음 (PK `base_dt`) | 공통 채번 테이블로 이관하면서 해소(A.2, §12) |
| `tb_cm_audit_h` (V6) | `reg_id` NULL 허용(규칙 NOT NULL), `log_dt`가 `reg_dt`와 중복 | (확정 2026-12-18) 새 data 버전에서 기존 `reg_id` NULL 행을 `'ANONYMOUS'`로 UPDATE → 새 table 버전에서 `reg_id` NOT NULL, `log_dt` 컬럼 삭제. 인덱스 `ix_cm_audit_log_dt`·`ix_cm_audit_login_dt`·`ix_cm_audit_target_login_dt`·`ix_cm_audit_action_dt`·`ix_cm_audit_pi`의 `log_dt`를 `reg_dt`로 다시 만듦. `AuditLogger.java`(INSERT의 `log_dt`, 로그인 전 행위의 `reg_id`=`ANONYMOUS`)·감사 조회 기준 컬럼 변경 |

### A.5 일시 저장 기준 UTC → KST 전환 (코드·설정, §2.7)

SQL 컬럼 변경은 없다(`TIMESTAMP` 그대로). 앱 코드·설정과 DB timezone을 바꾼다. 기존에 UTC로 저장된 행이 있으면 +9시간 보정 여부를 함께 정한다.

| 위치 | 현재 | 조치 |
|------|------|------|
| `office-app/src/main/resources/application.yml` 48행·75행 | `hibernate.jdbc.time_zone: UTC` | `Asia/Seoul` |
| `homepage-app/src/main/resources/application.yml` 43행·64행 | `hibernate.jdbc.time_zone: UTC` | `Asia/Seoul` |
| `office-app/src/test/resources/application-test.yml` 10행 · `homepage-app/src/test/resources/application-test.yml` 11행 | `time_zone: UTC` | `Asia/Seoul` |
| `office-app/.../auth/AuthService.java` 186행 · `AuditLogger.java` 36행 | `LocalDateTime.now(ZoneOffset.UTC)` | `Asia/Seoul` 기준 |
| `homepage-app/.../inquiry/InquiryConfig.java` 16행 | `Clock.systemUTC()` | `Asia/Seoul` 기준 `Clock` |
| `homepage-app/.../inquiry/InquiryService.java` 70행 | `LocalDateTime.ofInstant(now, ZoneOffset.UTC)` | `Asia/Seoul`(같은 파일 33행 `SEOUL` 상수) |
| `office-app/.../auth/CmUser.java` 15행 · `homepage-app/.../inquiry/HpInquiry.java` 19행 주석 | "UTC로 저장" | "KST로 저장" |
| `docker/docker-compose.yml` | DB timezone 설정 없음 | `TZ`/`PGTZ` 또는 `timezone=Asia/Seoul` 설정 |
| 운영 네이버 Cloud DB | 미설정 | timezone `Asia/Seoul` (파라미터 그룹 또는 접속 옵션) |
| `docs/decisions.md` D-INQ-9 · D-AUTH-15 | UTC 저장(제안) | KST 저장으로 갱신 |
| 테스트(`InquiryApiTest` 등) | UTC 전제 | KST 전제로 확인 |

### A.6 이미 맞는 것 (참고)

PK `seq` IDENTITY, `reg_*`/`upd_*` 기본 컬럼(감사·카운터 제외), `use_yn` 기본 `'Y'` + CHECK, `sort_ord`, `login_fail_cnt`, `row_cnt`, `inquiry_no` `VARCHAR(20)`, `ix_`/`uk_`/`ck_`/`fk_` 이름 관례.

### A.7 `schema_marker` 삭제 (A안 · 1회성 예외 · 운영 DB 생성 전에만)

| 대상 | 현재 | 조치 |
|------|------|------|
| `table/V1__baseline.sql` | `schema_marker` 테이블 생성(`TIMESTAMPTZ`·`TEXT`, 규칙 밖) | 내용을 빈 기준선으로 대체: 주석만 두거나 최소 문장 1개(예 `SELECT 1;`). 파일 이름·버전은 유지(table/V2 이후 번호 그대로) |
| `data/V1__schema_marker.sql` | 마커 1행 `INSERT` | no-op 주석으로 대체(버전 번호 유지, data/V2 이후 그대로). 파일 이름이 내용과 어긋나므로 `V1__baseline.sql`로 바꿀지는 그때 정함(로컬 초기화하므로 이름 변경 가능) |
| 로컬 DB | V1 체크섬 불일치로 Flyway 검증 실패 | Docker 볼륨 삭제 후 재생성(1회). 팀원·태블릿 등 다른 로컬 DB도 같은 날 초기화 |
| `docs/db-migration.md` 44행 | 「V1 baseline (테이블 + 마커 1행)」 | 빈 기준선으로 설명 갱신, 1회성 예외 기록 |
| 조건 | — | **운영·공유 DB가 생긴 뒤에는 이 방법을 쓰지 않는다**(그때는 새 버전에서 `DROP TABLE`) |

---

## 버전 이력

| 버전 | 일자 | 내용 |
|---|---|---|
| v1.0 | 2026-12-18 | 확정 (이전 확정 2026-12-17을 통합 개정). 버전 표기 시작(2026-12-18) |
| v1.1 | 2026-12-18 | §6 용어 추가: 브랜드, 킥오프 일자, 마감일자, 프로젝트 분류(2단계), 통합 견적(ERP 추가 요구). 컬럼 이름은 예정이며 테이블 생성 시 확정 |
| v1.2 | 2026-12-19 | 견적 슬라이스 테이블(table/V10) 생성에 맞춰 단어 `merge`·`margin`, 도메인 `ADDR`, 견적 공통코드 그룹 7개 등록, §6 컬럼 이름 확정(견적 설계 결정 D-ERP-13~19 반영) |
| v1.3 | 2026-12-19 | Flyway 통합·번호 재정렬(`docs/db-migration.md` v1.1)에 맞춰 §8 시드 번호 참조를 새 번호로 갱신(견적 코드 data/V5, 문의 코드 data/V2). 부록 A 등 지난 기록의 번호는 그대로 둔다 |
| v1.4 | 2026-12-19 | 첨부파일 테이블(table/V9) 생성에 맞춰 도메인 `FILE_EXT`·`FILE_PATH`·`FILE_SIZE` 등록, `HASH`에 파일 해시 용도 추가 |
| v1.5 | 2026-12-19 | §2.1 `_no` 정의에 외부 발급 등록번호 포함(D-NAME-12). 부록 A.3 `inquiry_cont` API 필드 정리 완료 표시(D-NAME-11) |
