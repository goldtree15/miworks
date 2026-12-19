# 거래처 관리 테이블 설계 (WBS P1-12) — 확정

- 작성 2026-12-19 · 상태: **확정(GoldTree 2026-12-19 답변 두 차례 반영)**. 구현 때 `table/V8__erp_quote.sql`을 고치고 로컬 DB를 초기화한다(운영 DB 전, D-MIG-1).
- 근거: 기획서(`docs/backup/client-plan.md` §3·§6), 요구사항 REQ-ERP-001~003 · REQ-CM-024, data-model §6.1(백업),
  홈페이지 CMS 설계 §2(백업), 결정 D-HP-2(파트너사)·D-HP-3(더보기), 명명규칙 `docs/db-naming-rules.md`,
  홈페이지 시안 파트너사 분류(`homepage-web/src/content/ko.js` partners.filters).
- 범위: 테이블·컬럼·제약·코드 + 홈페이지 공개 파트너 API의 데이터 조건. API·화면 구현은 설계 확정 뒤.

## 0. 1차 답변 반영 (2026-12-19 GoldTree)

| 답변 | 설계 반영 |
|---|---|
| 담당자는 등록 때 1명, 이후 추가 등록 가능 | 담당자를 **연결 테이블 `tb_erp_customer_contact_s`**로 분리. 마스터의 `contact_nm`·`contact_tel`은 옮기고 지운다 |
| 등록 때 분류·홈페이지 파트너 노출 항목을 넣는다. 분류는 홈페이지 파트너사 분류를 참조, **복수 선택** | 분류를 **연결 테이블 `tb_erp_customer_partner_s`**(거래처 1 : 분류 N)로. 값은 공통코드 `PARTNER_TP` |
| 홈페이지에 보여 주는 API도 만든다 | P1-12 범위에 `homepage-app` 공개 파트너 목록 API 포함(§6) |
| 거래처 코드는 기업·개인을 나눠 자동 발급. 구분+연도+순번(예 `B26001`) | 공통 채번으로 유형·연도별 순번(§4) |
| 대표 이메일도 입력(계산서 발행 때 사용) | 마스터에 `email` 추가 |
| 분류는 코스메틱·뷰티, IT·전자, 패션, 기타. 영문판은 기타를 Lifestyle & Culture로 | `PARTNER_TP` 4개 값(§5) |
| 설계 문서는 `docs/`에 남김 | 이 문서 |
| 개인 거래처는 한 번 더 검토 | **주민등록번호 컬럼은 이번에 넣지 않는다.** `customer_tp = P` 값과 코드 발급 규칙만 둔다(§8) |

## 1. 결론 요약

| 구분 | 내용 |
|---|---|
| `tb_erp_customer_m` (변경) | 컬럼 추가 8개(대표 전화, 대표 이메일, 비고, 홈페이지 노출 5개), 담당자 컬럼 2개 삭제(연결 테이블로 이동), CHECK 1개, 사업자등록번호 UNIQUE |
| `tb_erp_customer_contact_s` (신규) | 거래처 담당자(1 : N) |
| `tb_erp_customer_partner_s` (신규) | 거래처 파트너 분류(1 : N, 복수 선택) |
| `tb_erp_customer_file_s` (신규) | 거래처–파일 연결(홈페이지 로고). 첨부 규칙(업무마다 `_s` 연결)을 그대로 따름 |
| 공통코드 (신규) | `PARTNER_TP`(파트너 분류), `CUSTOMER_FILE_TP`(거래처 파일 유형), `NUMBERING_TP`에 `CUSTOMER` 추가 |
| 명명규칙 등록 | 정보 단어 `contact`(거래처 담당자)·`partner`(홈페이지 파트너 분류) §1.3, 채번 규칙 §12에 거래처 코드 행 |

## 2. `tb_erp_customer_m` 변경안

### 2.1 컬럼 (변경 후 전체)

| 컬럼 | 한글 | 타입 | NULL | 기본 | 변경 | 설명 |
|---|---|---|---|---|---|---|
| `seq` | 일련번호 | BIGINT IDENTITY | N | | | PK |
| `customer_cd` | 거래처 코드 | VARCHAR(20) | N | | 주석 | 서버 자동 발급(§4). UNIQUE |
| `customer_nm` | 거래처명 | VARCHAR(100) | N | | | 상호 또는 개인 이름 |
| `customer_tp` | 거래처 유형 | VARCHAR(20) | N | | | `CUSTOMER_TP`: B 사업자, P 개인 |
| `biz_reg_no` | 사업자등록번호 | VARCHAR(20) | Y | | 제약 | 숫자만. 사업자만. UNIQUE(부분) |
| `ceo_nm` | 대표자 이름 | VARCHAR(100) | Y | | | |
| `biz_cond_nm` · `biz_line_nm` | 업태 · 종목 | VARCHAR(100) | Y | | | 세금계산서용 |
| `zip_cd` · `base_addr` · `detail_addr` | 우편번호 · 주소1 · 주소2 | VARCHAR(20) · (200) · (200) | Y | | | C-1 |
| `rep_tel` | 대표 전화 | VARCHAR(20) | Y | | **추가** | `TEL` 도메인, 숫자만 |
| `email` | 대표 이메일 | VARCHAR(254) | Y | | **추가** | `EMAIL` 도메인. 세금계산서 발행 때 쓴다 |
| `customer_desc` | 거래처 설명(비고) | VARCHAR(1000) | Y | | **추가** | `_desc` 도메인 |
| `hp_expose_yn` | 홈페이지 노출 여부 | VARCHAR(1) | N | `'N'` | **추가** | `Y`만 홈페이지 파트너사에 나옴. 게시 동의(H-5) 전에는 N |
| `hp_disp_nm` | 홈페이지 표시명 | VARCHAR(100) | Y | | **추가** | 브랜드 표기(예 Dr.Jart+). 비우면 `customer_nm` |
| `hp_disp_en_nm` | 홈페이지 영문 표시명 | VARCHAR(100) | Y | | **추가** | 영문판(H-14). 비우면 `hp_disp_nm` |
| `hp_sort_ord` | 홈페이지 표시 순서 | INTEGER | N | `0` | **추가** | 작을수록 앞 |
| `hp_logo_alt_nm` | 로고 대체 텍스트 | VARCHAR(100) | Y | | **추가** | 명명규칙 §2.9(b)에 이미 정한 이름. 비우면 표시명 |
| ~~`contact_nm`~~ · ~~`contact_tel`~~ | 담당자 | | | | **삭제** | `tb_erp_customer_contact_s`로 이동 |
| `use_yn` · 공통 4컬럼 | | | N | | | 쓴 거래처는 삭제하지 않고 N |

분류는 §3.2 연결 테이블, 로고 파일은 §3.3 연결 테이블에 둔다(마스터 컬럼 아님).

### 2.2 제약·인덱스

```sql
CONSTRAINT ck_erp_customer_hp_expose CHECK (hp_expose_yn IN ('Y', 'N')),

CREATE UNIQUE INDEX uk_erp_customer_biz_reg ON tb_erp_customer_m (biz_reg_no) WHERE biz_reg_no IS NOT NULL;  -- 기존 ix_erp_customer_biz_reg 대체
CREATE INDEX ix_erp_customer_hp_expose      ON tb_erp_customer_m (hp_expose_yn, hp_sort_ord);
```

V8 원칙(DDL에 코드 값을 넣지 않고 서버에서 검사)을 예외 없이 따른다. 아래는 **서버 검사**다.
- 사업자(B)만 사업자등록번호를 넣는다.
- 개인(P) 거래처는 홈페이지에 노출할 수 없다. 저장 때 막고, 공개 조회 조건에도 `customer_tp = 'B'`를 넣어 이중으로 막는다.
- 노출(Y)로 저장하려면 분류가 1개 이상 있어야 한다(파트너사 페이지가 분류별로 묶어 보여 주므로).

## 3. 새 테이블

### 3.1 `tb_erp_customer_contact_s` — 거래처 담당자

| 컬럼 | 한글 | 타입 | NULL | 설명 |
|---|---|---|---|---|
| `seq` | 일련번호 | BIGINT IDENTITY | N | PK. API에서 담당자 수정·삭제 대상 지정에 쓴다 |
| `customer_cd` | 거래처 코드 | VARCHAR(20) | N | FK → `tb_erp_customer_m.customer_cd` |
| `contact_nm` | 담당자 이름 | VARCHAR(100) | N | 목록에서 가린다(REQ-ERP-003) |
| `contact_tel` | 담당자 연락처 | VARCHAR(20) | Y | `TEL`, 숫자만. 목록에서 가린다 |
| `email` | 담당자 이메일 | VARCHAR(254) | Y | `EMAIL`. 목록에서 가린다 |
| `contact_desc` | 담당자 설명 | VARCHAR(1000) | Y | 부서·직책·메모 |
| `sort_ord` | 표시 순서 | INTEGER | N | 기본 0. 가장 앞(가장 작은 값)이 대표 담당자 |
| `use_yn` · 공통 4컬럼 | | | N | 담당자 삭제는 `use_yn = N` |

```sql
CREATE INDEX ix_erp_customer_contact_customer ON tb_erp_customer_contact_s (customer_cd);
```

- 거래처 등록 API는 담당자 1명을 함께 받는다(선택 입력). 그 뒤 담당자 추가·수정·사용중지는 별도 API.
- 담당자 수 상한은 두지 않는다.

### 3.2 `tb_erp_customer_partner_s` — 거래처 파트너 분류(복수 선택)

| 컬럼 | 한글 | 타입 | NULL | 설명 |
|---|---|---|---|---|
| `seq` | 일련번호 | BIGINT IDENTITY | N | PK |
| `customer_cd` | 거래처 코드 | VARCHAR(20) | N | FK → `tb_erp_customer_m.customer_cd` |
| `partner_tp` | 파트너 분류 | VARCHAR(20) | N | 공통코드 `PARTNER_TP` |
| `use_yn` · 공통 4컬럼 | | | N | |

```sql
CONSTRAINT uk_erp_customer_partner UNIQUE (customer_cd, partner_tp),
CREATE INDEX ix_erp_customer_partner_tp ON tb_erp_customer_partner_s (partner_tp);
```

- 분류는 거래처 저장 때 체크 박스 목록을 통째로 받아 바꾼다(빠진 분류는 `use_yn = N`, 다시 고르면 `Y`).
- 노출 여부와 상관없이 분류를 넣을 수 있다(노출 전 미리 정리).

### 3.3 `tb_erp_customer_file_s` — 거래처–파일 연결(홈페이지 로고)

| 컬럼 | 한글 | 타입 | NULL | 설명 |
|---|---|---|---|---|
| `seq` | 일련번호 | BIGINT IDENTITY | N | PK |
| `customer_cd` | 거래처 코드 | VARCHAR(20) | N | FK → `tb_erp_customer_m.customer_cd` |
| `file_seq` | 파일 일련번호 | BIGINT | N | FK → `tb_cm_file_m.seq` (V9 `tb_hp_inquiry_file_s`와 같은 방식) |
| `file_tp` | 파일 유형 | VARCHAR(20) | N | 공통코드 `CUSTOMER_FILE_TP`: `HP_LOGO`. 거래처당 사용 중인 `HP_LOGO`는 1개(서버 검사) |
| `sort_ord` | 표시 순서 | INTEGER | N | 기본 0 |
| `use_yn` · 공통 4컬럼 | | | N | 로고를 바꾸면 이전 행은 N |

```sql
CONSTRAINT uk_erp_customer_file UNIQUE (customer_cd, file_seq),
CREATE INDEX ix_erp_customer_file_file ON tb_erp_customer_file_s (file_seq);
```

- 로고 파일 형식: png·svg·jpg(허용 확장자 목록은 서버 설정). 흑백 통일은 디자인 규칙이라 업로드 때 검사하지 않는다.

## 4. 거래처 코드 자동 발급

| 항목 | 내용 |
|---|---|
| 형식 | 구분 1자리 + 연도 2자리 + 순번 3자리. 예 사업자 `B26001`, 개인 `P26001` (사번 `E26001`과 같은 방식) |
| 채번 | `tb_cm_numbering_m`: `numbering_tp = 'CUSTOMER'`, `sub_tp = customer_tp`(B/P), `base_date` = 등록 연도 1월 1일(KST). 해마다 1부터 다시 |
| 시점 | 거래처 등록과 같은 트랜잭션에서 발급. 사용자는 코드를 입력하지 않는다 |
| 유형 변경 | 등록 뒤 유형(B↔P)은 바꾸지 않는다(코드 앞자리가 어긋나므로). 잘못 등록하면 사용중지 후 새로 등록 |
| 상한 | 한 해 유형별 999건. 넘으면 등록을 막는다(서버 검사, 사번 규칙과 같음) |

- 명명규칙 §12 이관 표에 거래처 코드 행을 더한다: `numbering_tp='CUSTOMER'`, `sub_tp`=거래처 유형, `base_date`=등록 연도 1월 1일.

## 5. 공통코드

| 그룹 | 값(code_cd · code_nm) | 근거 |
|---|---|---|
| `PARTNER_TP` 파트너 분류 | `COSM` 코스메틱·뷰티 · `IT` IT·전자 · `FASH` 패션 · `ETC` 기타 | 시안 파트너사 분류(ko: 전체·코스메틱·뷰티·IT·전자·패션·기타). "전체"는 화면 필터라 코드로 두지 않는다 |
| `CUSTOMER_FILE_TP` 거래처 파일 유형 | `HP_LOGO` 홈페이지 로고 | §3.3 |
| `NUMBERING_TP` (기존) | `CUSTOMER` 거래처 코드 추가 | §4 |

- 영문 표기(확정): `COSM` Beauty & Cosmetics · `IT` Tech & Electronics · `FASH` Fashion · `ETC` **Lifestyle & Culture**. 공통코드에는 한글 이름만 두므로, 공개 API는 코드를 내보내고 영문 표기는 홈페이지 화면 문구(`homepage-web` en)에서 붙인다.
- 대표 실적(portfolio) 필터(코스메틱·패션·IT·기타)도 같은 `PARTNER_TP`를 쓸 수 있지만 이번 범위가 아니다.

## 6. 홈페이지 공개 파트너 API (데이터 조건)

```text
homepage-app  GET /api/public/partners?lang=ko|en
  SELECT … FROM tb_erp_customer_m c
   WHERE c.use_yn = 'Y' AND c.hp_expose_yn = 'Y' AND c.customer_tp = 'B'
   ORDER BY c.hp_sort_ord, c.customer_nm
  + 분류(tb_erp_customer_partner_s, use_yn = 'Y'), 로고(tb_erp_customer_file_s HP_LOGO, use_yn = 'Y')
```

- 내보내는 값: 표시명(언어별, 비면 대체), 분류 코드 목록, 로고 URL(없으면 null → 화면이 텍스트 워드마크), 로고 대체 텍스트, 순서. 분류별 건수와 전체 건수(D-HP-3, 화면의 "28개 브랜드"·분류별 건수 표시용).
- **절대 내보내지 않는 값**: 거래처 코드, 사업자등록번호, 대표자, 주소, 대표 전화, 담당자 전부, 비고.
- 로고 이미지 공개 제공 경로(공개 파일 조회 API)는 첨부 저장소 구조에 맞춰 API 설계 때 정한다 — **미확정**.
- `homepage-app`은 마이그레이션을 돌리지 않고 조회만 한다(CLAUDE.md).

## 7. 서버 규칙(테이블 밖, API 설계 때 반영)

- 목록 응답에서 담당자 이름·연락처·이메일을 가린다(REQ-ERP-003). 상세에서 전체 보기 → 감사 `VIEW_PI`.
- 등록·수정 → 감사 `CREATE`·`UPDATE`(REQ-ERP-001). 홈페이지 노출 변경도 `UPDATE`.
- 권한: ERP 모듈 할당 + 거래처 메뉴 CRUD 권한(역할–메뉴). 메뉴 코드와 역할별 시드는 API 단계에서 기준 템플릿대로.

## 8. 하지 않을 것 (Out of scope)

- **개인 거래처 주민등록번호 저장·가림·암호화**(한 번 더 검토하기로 함. 검토가 끝나면 새로 설계).
- 매입처/매출처 구분 컬럼(한 회사가 둘 다일 수 있음, Q-35).
- 홈페이지 전용 파트너 마스터 테이블(CMS 설계 §2.1: 마스터 중복 금지).
- 국세청 사업자 진위·휴폐업 조회 연동, 홈택스 연동.
- 거래처 계좌번호.
- 대표 실적(portfolio)과 파트너 연결.

## 8a. ERP 시안(`internal/erp-mockup-src/customers.html`) 대조 (2026-12-19 추가)

설계 확정 뒤 시안과 대조했다. 테이블은 바꿀 것이 없고, 아래는 API·화면에서 맞출 것이다.

| 시안 | 설계 | 처리 |
|---|---|---|
| 거래처명*, 사업자등록번호, 대표자명, 업태·종목, 주소, 대표 전화, 이메일, 비고, 사용여부 | 모두 있음 | 일치 |
| 거래처코드 "번호 체계 협의 중"(예시 `C000101`) | `B26001`·`P26001` 자동 발급 | GoldTree 결정이 우선 |
| 담당자·연락처 1칸 | 담당자 연결 테이블(여러 명) | GoldTree 결정이 우선 |
| 거래처 유형(사업자/개인) 칸 없음 | `customer_tp` 필수 | 기획 Q-59·코드 발급에 필요해 추가. 화면에 칸을 더한다 |
| 홈페이지 파트너 영역 없음 | `hp_*`·분류·로고 | 결정 D-HP-2와 홈페이지 시안 파트너사 페이지에서 추가 |
| 사업자등록번호 "진위 확인" 버튼 | 없음(국세청 연동은 범위 밖) | **확인 필요** |
| 주소 검색 버튼 | 주소1·주소2 | 화면에서 주소 검색 서비스로 채움(테이블 영향 없음) |
| 목록 필터 "사용처"(대상회사·매입처·매출처), 상세 "사용 현황"(사업·견적 라인 건수) | 구분 컬럼 없음 | 사업·견적 라인 사용 이력에서 계산(API) |
| 목록 엑셀 다운로드 | — | API에서 제공(담당자 정보는 가림) |

## 9. 구현 때 함께 고칠 문서

- `docs/db-naming-rules.md`: §1.3 정보 단어 `contact`(ERP 거래처 담당자)·`partner`(홈페이지 파트너 분류) 등록, §8 공통코드 그룹 `PARTNER_TP`·`CUSTOMER_FILE_TP`, §12 거래처 코드 채번 행.
- `docs/decisions.md`: 이 문서의 결정(담당자 분리, 분류 복수 선택, 코드 형식, 대표 이메일, 개인 거래처 보류) 기록.
- `docs/api/`: 거래처 관리 API·홈페이지 공개 파트너 API 명세.
