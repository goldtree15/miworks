# 거래처·브랜드 관리 테이블 설계 (WBS P1-12)

- 작성 2026-12-19 · 상태: **확정(GoldTree 2026-12-19 답변 반영)**.
  구현 때 `table/V8__erp_quote.sql`을 고치고 로컬 DB를 초기화한다(운영 DB 전, D-MIG-1).
- 근거: 기획서(`docs/backup/client-plan.md` §3·§6), 요구사항 REQ-ERP-001~003 · REQ-ERP-011 · REQ-CM-024, data-model §6.1(백업),
  홈페이지 CMS 설계 §2(백업), 결정 D-HP-2(파트너사)·D-HP-3(더보기), 명명규칙 `docs/db-naming-rules.md`,
  ERP 시안 `internal/erp-mockup-src/customers.html`, 홈페이지 시안 파트너사 분류(`homepage-web/src/content/ko.js` partners.filters),
  국세청 사업자등록정보 진위확인 및 상태조회 서비스(공공데이터포털 15081808).
- 범위: 테이블·컬럼·제약·코드 + 홈페이지 공개 파트너 API·사업자 검증의 데이터 조건. API·화면 구현은 설계 확정 뒤.

## 0. GoldTree 결정 (2026-12-19)

| 결정 | 설계 반영 |
|---|---|
| 담당자는 등록 때 1명, 이후 추가 등록 가능 | 연결 테이블 `tb_erp_customer_contact_s`(§3.1). 마스터의 `contact_nm`·`contact_tel`은 옮기고 지운다 |
| 대표 이메일도 입력(계산서 발행 때 사용) | 거래처에 `email` |
| 거래처 코드는 기업·개인을 나눠 자동 발급. 구분+연도+순번(`B26001`, `P26001`) | 공통 채번(§5) |
| 홈페이지에 보여 주는 API도 만든다 | `homepage-app` 공개 파트너 API(§7) |
| 분류는 홈페이지 파트너사 분류를 참조, 복수 선택. 코스메틱·뷰티, IT·전자, 패션, 기타(영문판 기타 = Lifestyle & Culture) | 공통코드 `PARTNER_TP`(§6) + 연결 테이블 |
| 사업자등록번호 확인 기능을 **"검증"**이라는 이름으로 넣는다 | 개업일자·검증 결과 컬럼(§2), 국세청 공개 API(§8) |
| 거래처별 브랜드 등록 — **A안: 거래처 안의 브랜드 탭** | 브랜드 테이블 `tb_erp_brand_m`(§4). 수주사업은 브랜드를 골라 등록 |
| 홈페이지에는 브랜드가 아닌 **거래처**를 보여 준다 | 홈페이지 노출 항목·분류·로고는 **거래처 단위**(§2·§3.2·§3.3). 브랜드는 ERP 업무용 |
| 개인 거래처는 한 번 더 검토 | 주민등록번호 컬럼은 이번에 넣지 않는다(§10) |
| 설계 문서는 `docs/`에 남김 | 이 문서 |

## 1. 결론 요약

```text
tb_erp_customer_m (거래처)
  (홈페이지 파트너 노출 단위)
 ├─ 1:N tb_erp_customer_contact_s (담당자)
 ├─ 1:N tb_erp_customer_partner_s (파트너 분류, 복수 선택)
 ├─ 1:N tb_erp_customer_file_s → tb_cm_file_m (홈페이지 로고)
 └─ 1:N tb_erp_brand_m (브랜드)
          └─ 1:N tb_erp_business_m (수주사업, brand_cd로 참조)
```

| 구분 | 내용 |
|---|---|
| `tb_erp_customer_m` (변경) | 추가 12개(대표 전화, 대표 이메일, 비고, 개업일자, 검증 결과 3개, 홈페이지 노출 5개), 담당자 컬럼 2개 삭제, 사업자등록번호 UNIQUE |
| `tb_erp_customer_contact_s` (신규) | 거래처 담당자 |
| `tb_erp_brand_m` (신규) | 거래처별 브랜드 + 홈페이지 노출 항목 |
| `tb_erp_customer_partner_s` (신규) | 거래처 파트너 분류(복수 선택) |
| `tb_erp_customer_file_s` (신규) | 거래처–파일 연결(홈페이지 로고). 첨부 규칙(업무마다 `_s` 연결) 그대로 |
| `tb_erp_business_m` (변경) | `brand_nm`(자유 입력) → `brand_cd`(브랜드 참조) |
| 공통코드 (신규) | `PARTNER_TP`, `CUSTOMER_FILE_TP`, `BIZ_STS`, `NUMBERING_TP`에 `CUSTOMER`·`BRAND` 추가 |
| 명명규칙 등록 | 정보 단어 `contact`·`brand`·`partner`(§1.3), 채번 §12 행 2개 |

## 2. `tb_erp_customer_m` 변경안

| 컬럼 | 한글 | 타입 | NULL | 기본 | 변경 | 설명 |
|---|---|---|---|---|---|---|
| `seq` | 일련번호 | BIGINT IDENTITY | N | | | PK |
| `customer_cd` | 거래처 코드 | VARCHAR(20) | N | | 주석 | 서버 자동 발급(§5). UNIQUE |
| `customer_nm` | 거래처명 | VARCHAR(100) | N | | | 상호 또는 개인 이름 |
| `customer_tp` | 거래처 유형 | VARCHAR(20) | N | | | `CUSTOMER_TP`: B 사업자, P 개인. 등록 뒤 변경 불가 |
| `biz_reg_no` | 사업자등록번호 | VARCHAR(20) | Y | | 제약 | 숫자 10자리. 사업자만. UNIQUE(부분) |
| `ceo_nm` | 대표자 이름 | VARCHAR(100) | Y | | | 검증(진위 확인)에 쓴다 |
| `open_date` | 개업일자 | DATE | Y | | **추가** | 사업자등록증의 개업연월일. 검증(진위 확인)에 쓴다 |
| `biz_cond_nm` · `biz_line_nm` | 업태 · 종목 | VARCHAR(100) | Y | | | 세금계산서용 |
| `zip_cd` · `base_addr` · `detail_addr` | 우편번호 · 주소1 · 주소2 | VARCHAR(20) · (200) · (200) | Y | | | C-1. 화면의 주소 검색으로 채움 |
| `rep_tel` | 대표 전화 | VARCHAR(20) | Y | | **추가** | `TEL`, 숫자만 |
| `email` | 대표 이메일 | VARCHAR(254) | Y | | **추가** | `EMAIL`. 세금계산서 발행 때 쓴다 |
| `customer_desc` | 거래처 설명(비고) | VARCHAR(1000) | Y | | **추가** | `_desc` |
| `biz_valid_yn` | 사업자 진위 일치 여부 | VARCHAR(1) | Y | | **추가** | 마지막 검증 결과. 검증 전 NULL |
| `biz_sts` | 사업자 상태 | VARCHAR(20) | Y | | **추가** | 공통코드 `BIZ_STS`: 계속·휴업·폐업. 마지막 검증 결과 |
| `biz_verify_dt` | 사업자 검증 일시 | TIMESTAMP | Y | | **추가** | 마지막 검증 일시(KST) |
| `hp_expose_yn` | 홈페이지 노출 여부 | VARCHAR(1) | N | `'N'` | **추가** | `Y`만 홈페이지 파트너사에 나옴. 게시 동의(H-5) 전에는 N |
| `hp_disp_nm` | 홈페이지 표시명 | VARCHAR(100) | Y | | **추가** | 비우면 `customer_nm`. 홈페이지용 표기(예 영문 상호·약칭) |
| `hp_disp_en_nm` | 홈페이지 영문 표시명 | VARCHAR(100) | Y | | **추가** | 영문판(H-14). 비우면 `hp_disp_nm` |
| `hp_sort_ord` | 홈페이지 표시 순서 | INTEGER | N | `0` | **추가** | 작을수록 앞 |
| `hp_logo_alt_nm` | 로고 대체 텍스트 | VARCHAR(100) | Y | | **추가** | 명명규칙 §2.9(b)의 이름. 비우면 표시명 |
| ~~`contact_nm`~~ · ~~`contact_tel`~~ | 담당자 | | | | **삭제** | §3.1로 이동 |
| `use_yn` · 공통 4컬럼 | | | N | | | 쓴 거래처는 삭제하지 않고 N |

```sql
CONSTRAINT ck_erp_customer_biz_valid CHECK (biz_valid_yn IS NULL OR biz_valid_yn IN ('Y', 'N')),
CONSTRAINT ck_erp_customer_hp_expose CHECK (hp_expose_yn IN ('Y', 'N')),
CREATE UNIQUE INDEX uk_erp_customer_biz_reg ON tb_erp_customer_m (biz_reg_no) WHERE biz_reg_no IS NOT NULL;  -- 기존 ix_erp_customer_biz_reg 대체
CREATE INDEX ix_erp_customer_hp_expose ON tb_erp_customer_m (hp_expose_yn, hp_sort_ord);
```

서버 검사(V8 원칙: DDL에 코드 값을 넣지 않는다):
- 사업자(B)만 사업자등록번호·개업일자·검증을 쓴다.
- 개인(P) 거래처는 홈페이지에 노출할 수 없다. 저장 때 막고, 공개 조회 조건에도 `customer_tp = 'B'`를 넣어 이중으로 막는다.
- 노출(Y)로 저장하려면 분류가 1개 이상 있어야 한다.
- 사업자등록번호·대표자·개업일자 중 하나를 고치면 검증 결과 3개를 비운다(다시 검증하도록).

## 3. 거래처 하위 테이블

### 3.1 `tb_erp_customer_contact_s`

| 컬럼 | 한글 | 타입 | NULL | 설명 |
|---|---|---|---|---|
| `seq` | 일련번호 | BIGINT IDENTITY | N | PK. API에서 수정·사용중지 대상 지정 |
| `customer_cd` | 거래처 코드 | VARCHAR(20) | N | FK → `tb_erp_customer_m.customer_cd` |
| `contact_nm` | 담당자 이름 | VARCHAR(100) | N | 목록에서 가린다(REQ-ERP-003) |
| `contact_tel` | 담당자 연락처 | VARCHAR(20) | Y | `TEL`. 목록에서 가린다 |
| `email` | 담당자 이메일 | VARCHAR(254) | Y | `EMAIL`. 목록에서 가린다 |
| `contact_desc` | 담당자 설명 | VARCHAR(1000) | Y | 부서·직책·메모 |
| `sort_ord` | 표시 순서 | INTEGER | N | 기본 0. 가장 앞이 대표 담당자 |
| `use_yn` · 공통 4컬럼 | | | N | 삭제는 `use_yn = N` |

```sql
CREATE INDEX ix_erp_customer_contact_customer ON tb_erp_customer_contact_s (customer_cd);
```

- 거래처 등록 때 담당자 1명을 함께 받는다(선택). 이후 상세 화면에서 추가·수정·사용중지. 상한 없음.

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

- 저장 때 체크 박스 목록을 통째로 받아 바꾼다(빠진 분류는 `use_yn = N`, 다시 고르면 `Y`).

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

## 4. 브랜드

### 4.1 `tb_erp_brand_m` — 거래처별 브랜드

| 컬럼 | 한글 | 타입 | NULL | 기본 | 설명 |
|---|---|---|---|---|---|
| `seq` | 일련번호 | BIGINT IDENTITY | N | | PK |
| `brand_cd` | 브랜드 코드 | VARCHAR(20) | N | | 서버 자동 발급(§5). UNIQUE |
| `customer_cd` | 거래처 코드 | VARCHAR(20) | N | | FK → `tb_erp_customer_m.customer_cd`. 브랜드를 가진 회사 |
| `brand_nm` | 브랜드명 | VARCHAR(200) | N | | 표기 그대로(예 Dr.Jart+). 사업·견적·출력물에 쓴다 |
| `brand_en_nm` | 브랜드 영문명 | VARCHAR(200) | Y | | 영문 출력물용 |
| `brand_desc` | 브랜드 설명 | VARCHAR(1000) | Y | | 메모 |
| `use_yn` · 공통 4컬럼 | | | N | | 쓴 브랜드는 삭제하지 않고 N |

```sql
CONSTRAINT uk_erp_brand_cd UNIQUE (brand_cd),
CONSTRAINT uk_erp_brand_customer_nm UNIQUE (customer_cd, brand_nm),
CONSTRAINT ck_erp_brand_use CHECK (use_yn IN ('Y', 'N')),
CONSTRAINT fk_erp_brand_customer FOREIGN KEY (customer_cd) REFERENCES tb_erp_customer_m (customer_cd),
CREATE INDEX ix_erp_brand_customer ON tb_erp_brand_m (customer_cd);
CREATE INDEX ix_erp_brand_nm ON tb_erp_brand_m (brand_nm);
```

- 브랜드는 ERP 업무용이다. 홈페이지 파트너사에는 브랜드가 아니라 거래처가 나온다(GoldTree 2026-12-19).

서버 검사:
- 개인(P) 거래처에는 브랜드를 등록하지 않는다.
- 브랜드가 다른 회사로 넘어가면 기존 브랜드를 사용중지하고 새 거래처에 새로 등록한다(지난 사업의 거래처·브랜드 관계를 지키기 위해 `customer_cd`는 고치지 않는다).

### 4.2 `tb_erp_business_m` 변경 — 브랜드를 골라 등록

| 컬럼 | 변경 |
|---|---|
| ~~`brand_nm` VARCHAR(200) NOT NULL~~ | **삭제** |
| `brand_cd` VARCHAR(20) NOT NULL | **추가**. FK → `tb_erp_brand_m.brand_cd` |
| `customer_cd` | 유지(대상회사). 서버가 "브랜드의 거래처 = 사업의 대상회사"를 검사 |

```sql
CONSTRAINT fk_erp_business_brand FOREIGN KEY (brand_cd) REFERENCES tb_erp_brand_m (brand_cd),
CREATE INDEX ix_erp_business_brand ON tb_erp_business_m (brand_cd);  -- 기존 brand_nm 인덱스 대체
```

- REQ-ERP-011의 미확정 "브랜드를 목록으로 관리할지 자유 입력인지"를 **목록 관리**로 닫는다.
- 화면 흐름: 사업 등록 때 거래처를 고르면 그 거래처의 사용 중인 브랜드 목록이 나온다. 목록에 없으면 거래처 상세의 브랜드 탭에서 먼저 등록한다.
- 견적 API(`docs/api/office-quote.openapi.yaml`)의 `brandNm`(조인)은 그대로 쓸 수 있다(브랜드 테이블에서 조인). 계약 변경 없음.

## 5. 코드 자동 발급

| 코드 | 형식 | 채번(`tb_cm_numbering_m`) |
|---|---|---|
| 거래처 (확정) | 구분 1자리 + 연도 2자리 + 순번 3자리. `B26001`, `P26001` | `numbering_tp='CUSTOMER'`, `sub_tp`=B/P, `base_date`=등록 연도 1월 1일. 해마다 1부터 |
| 브랜드 (확정) | `BR` + 연도 2자리 + 순번 3자리. `BR26001` | `numbering_tp='BRAND'`, `sub_tp='-'`, `base_date`=등록 연도 1월 1일 |

- 둘 다 등록과 같은 트랜잭션에서 발급, 사용자는 입력하지 않는다. 한 해 999건 초과 시 등록을 막는다(사번 규칙과 같음).
- 거래처 유형(B↔P)은 등록 뒤 바꾸지 않는다(코드 앞자리가 어긋나므로).

## 6. 공통코드

| 그룹 | 값(code_cd · code_nm) | 근거 |
|---|---|---|
| `PARTNER_TP` 파트너 분류 | `COSM` 코스메틱·뷰티 · `IT` IT·전자 · `FASH` 패션 · `ETC` 기타 | 홈페이지 시안 파트너사 분류. "전체"는 화면 필터라 코드 아님 |
| `CUSTOMER_FILE_TP` 거래처 파일 유형 | `HP_LOGO` 홈페이지 로고 | §3.3 |
| `BIZ_STS` 사업자 상태 | `01` 계속사업자 · `02` 휴업자 · `03` 폐업자 | 국세청 상태조회 응답 코드(`b_stt_cd`)를 그대로 쓴다. 값은 구현 때 공식 명세로 다시 확인 |
| `NUMBERING_TP` (기존) | `CUSTOMER` 거래처 코드 · `BRAND` 브랜드 코드 추가 | §5 |

- 파트너 분류 영문 표기(확정): Beauty & Cosmetics · Tech & Electronics · Fashion · **Lifestyle & Culture**(기타). 공통코드에는 한글 이름만 두고, 공개 API는 코드를 내보내며 영문 표기는 홈페이지 화면 문구에서 붙인다.

## 7. 홈페이지 공개 파트너 API (데이터 조건)

```text
homepage-app  GET /api/public/partners?lang=ko|en
  SELECT … FROM tb_erp_customer_m c
   WHERE c.use_yn = 'Y' AND c.hp_expose_yn = 'Y' AND c.customer_tp = 'B'
   ORDER BY c.hp_sort_ord, c.customer_nm
  + 분류(tb_erp_customer_partner_s, use_yn='Y'), 로고(tb_erp_customer_file_s HP_LOGO, use_yn='Y')
```

- 내보내는 값: 표시명(언어별: 영문 → `hp_disp_en_nm`, 비면 `hp_disp_nm`, 비면 `customer_nm`), 분류 코드 목록, 로고 URL(없으면 null → 화면이 텍스트 워드마크), 로고 대체 텍스트, 순서, 분류별 건수·전체 건수(D-HP-3).
- **내보내지 않는 값**: 거래처 코드, 사업자등록번호, 대표자, 개업일자, 주소, 전화, 이메일, 담당자 전부, 비고, 검증 결과, 브랜드.
- 거래처를 사용중지하면 홈페이지에서도 빠진다.
- 로고 이미지 공개 제공 경로는 첨부 저장소 구조에 맞춰 API 설계 때 정한다 — **미확정**.
- `homepage-app`은 마이그레이션을 돌리지 않고 조회만 한다.

## 8. 사업자 "검증" (국세청 공개 API)

- 사용 API: 공공데이터포털 "국세청_사업자등록정보 진위확인 및 상태조회 서비스"(REST, JSON, 활용신청 자동승인, 30분 주기 갱신·신규 개업자 1~2일 지연). 홈택스 연동(범위 밖)과는 다른 공개 API다.
- 화면: 사업자등록번호 옆 **"검증"** 버튼. 상태조회(번호만) + 진위확인(번호·대표자·개업일자)을 함께 부르고, 결과를 `biz_valid_yn`·`biz_sts`·`biz_verify_dt`에 저장한다. 개업일자가 비어 있으면 상태조회만 한다.
- 인증키는 서버 환경 변수(저장소·화면에 두지 않음). 브라우저가 국세청을 직접 부르지 않고 `office-app`이 대신 부른다.
- 국세청 응답 실패는 저장하지 않고 화면에 알린다. 검증하지 않아도 거래처 저장은 막지 않는다(검증 필수 여부 — **미확정**, 제안: 필수 아님).
- 요청 주소·필드는 구현 때 공식 명세(data.go.kr/data/15081808)로 확인한다.

## 9. 서버 규칙(API 설계 때 반영)

- 목록 응답에서 담당자 이름·연락처·이메일을 가린다(REQ-ERP-003). 상세에서 전체 보기 → 감사 `VIEW_PI`.
- 등록·수정 → 감사 `CREATE`·`UPDATE`(REQ-ERP-001). 브랜드·홈페이지 노출 변경도 `UPDATE`.
- 목록 필터 "사용처"(대상회사·매입처·매출처)와 상세 "사용 현황"은 사업·견적 라인 사용 이력에서 계산한다(ERP 시안). 엑셀 다운로드 제공(담당자 가림).
- 권한: ERP 모듈 할당 + 거래처 메뉴 CRUD 권한(역할–메뉴). 브랜드는 거래처 메뉴 권한을 따른다(별도 메뉴 없음, A안).

## 10. 하지 않을 것 (Out of scope)

- 개인 거래처 주민등록번호 저장·가림·암호화(한 번 더 검토 후 새로 설계).
- 매입처/매출처 구분 컬럼(Q-35), 홈페이지 전용 파트너 마스터 테이블(CMS 설계 §2.1).
- 별도 "브랜드 관리" 메뉴(B안).
- 브랜드 단위 홈페이지 노출(홈페이지에는 거래처가 나온다).
- 홈택스 연동, 거래처 계좌번호, 대표 실적(portfolio)과 브랜드 연결.

## 11. ERP 시안(`customers.html`) 대조

| 시안 | 설계 | 처리 |
|---|---|---|
| 거래처명*, 사업자등록번호, 대표자명, 업태·종목, 주소, 대표 전화, 이메일, 비고, 사용여부 | 모두 있음 | 일치 |
| 거래처코드 "번호 체계 협의 중" | `B26001`·`P26001` | GoldTree 결정 |
| 담당자·연락처 1칸 | 담당자 여러 명 | GoldTree 결정 |
| 사업자등록번호 "진위 확인" 버튼 | **"검증"** 버튼 + 개업일자·결과 컬럼 | GoldTree 결정 |
| 거래처 유형 칸 없음 | `customer_tp` 필수 | 기획 Q-59·코드 발급. 화면에 칸 추가 |
| 브랜드·홈페이지 파트너 영역 없음 | 브랜드 탭 + 거래처별 홈페이지 노출 | GoldTree 결정(A안, 노출은 거래처)·D-HP-2. 화면에 탭·영역 추가 |
| 주소 검색 버튼 | 주소1·주소2 | 화면 처리 |
| 사용처 필터·사용 현황·엑셀 다운로드 | — | API(§9) |

## 12. 구현 때 함께 고칠 문서

- `docs/db-naming-rules.md`: §1.3 정보 단어 `contact`(거래처 담당자)·`brand`(브랜드)·`partner`(홈페이지 파트너 분류), §6 용어 `brand_nm`·`brand_cd` 갱신, 무접미 아님 확인(`open_date`·`biz_sts`·`biz_valid_yn`·`biz_verify_dt`는 기존 접미), §8 공통코드 그룹, §12 채번 행 2개.
- `docs/requirements.md`: REQ-ERP-011 브랜드 관리 방식(목록 관리) 반영.
- `docs/decisions.md`: 이 문서 §0의 결정.
- `docs/api/`: 거래처·브랜드 API, 홈페이지 공개 파트너 API 명세.
