-- ERP 견적 슬라이스 뼈대: 거래처 · 수주사업 · 프로젝트 · 견적 · 견적 라인 · 견적 상태 이력 · 마진 이력 · 통합 견적 연결.
-- 의도: docs/intent/quote-design-contract.md (WBS P1-02) · 업무 구조: docs/requirements.md 부록 B.3
-- 규칙: docs/db-naming-rules.md (이 버전에서 단어 merge·margin, 도메인 ADDR, 코드 그룹 7개를 등록)
-- 결정: docs/decisions.md 2026-12-19 견적 설계 D-ERP-13~19(마진 금액 컬럼·마진 이력, 사업 등록자 = 팀장,
--       세금신고 분류 2단계, 매출 라인 가림, 통합 견적 조건, 프로젝트 새 견적 허용)
--
-- 미확정이라 컬럼을 두지 않은 것(정해지면 새 table 버전으로 추가):
--   거래처   개인 거래처 주민등록번호(암호화 방식·대상 컬럼 Q-112, 정산 권한자 Q-59), 이메일·비고
--   사업     브랜드 코드 관리 여부(지금은 brand_nm 자유 입력), 마감일자 수정 이력, 수주 금액
--   프로젝트 부서(dept_cd)·참여 인원 테이블(부서·조직 자료 수령 후), 사업 기간 검사(보류)
--   견적     마진 절삭 여부·단위·입력자·입력 시점·라인 표시, 세금신고일자(P2-03), 라인 스냅샷(Q-24)
--   라인     단위·부가세 구분·계정과목(Q-13·Q-15, 항목 코드 P1-13), 입력 단계, 전표일자(E-7)
--   통합     한 원 견적이 여러 통합 견적에 들어갈 수 있는지(그래서 원 견적 단독 UNIQUE 없음), 통합 견적 번호 규칙
-- 코드 값 검사(_tp·_sts 값이 공통코드에 있는지, 상태·역할별 권한)는 서버에서 한다. DDL에 코드 값을 넣지 않는다.

-- ---------------------------------------------------------------------------
-- 거래처 (대상회사 · 매입처 · 매출처를 한 테이블에서. 한 회사가 매입처이자 매출처일 수 있다)
-- ---------------------------------------------------------------------------
CREATE TABLE tb_erp_customer_m (
    seq            BIGINT         GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    customer_cd    VARCHAR(20)    NOT NULL,
    customer_nm    VARCHAR(100)   NOT NULL,
    customer_tp    VARCHAR(20)    NOT NULL,
    biz_reg_no     VARCHAR(20),
    ceo_nm         VARCHAR(100),
    biz_cond_nm    VARCHAR(100),
    biz_line_nm    VARCHAR(100),
    zip_cd         VARCHAR(20),
    base_addr      VARCHAR(200),
    detail_addr    VARCHAR(200),
    contact_nm     VARCHAR(100),
    contact_tel    VARCHAR(20),
    use_yn         VARCHAR(1)     NOT NULL DEFAULT 'Y',
    reg_id         VARCHAR(20)    NOT NULL,
    reg_dt         TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    upd_id         VARCHAR(20)    NOT NULL,
    upd_dt         TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_erp_customer_cd UNIQUE (customer_cd),
    CONSTRAINT ck_erp_customer_use CHECK (use_yn IN ('Y', 'N'))
);

CREATE INDEX ix_erp_customer_nm ON tb_erp_customer_m (customer_nm);
CREATE INDEX ix_erp_customer_biz_reg ON tb_erp_customer_m (biz_reg_no);

COMMENT ON TABLE tb_erp_customer_m IS 'ERP 거래처 마스터(대상회사·매입처·매출처). 쓴 거래처는 삭제하지 않고 use_yn=N';
COMMENT ON COLUMN tb_erp_customer_m.customer_cd IS '거래처 코드(업무 키). 발급 형식 미확정';
COMMENT ON COLUMN tb_erp_customer_m.customer_tp IS 'CUSTOMER_TP: B 사업자, P 개인(단시간 근무자 정산용, REQ-ERP-002)';
COMMENT ON COLUMN tb_erp_customer_m.biz_reg_no IS '사업자등록번호(숫자만). 사업자(B)만';
COMMENT ON COLUMN tb_erp_customer_m.biz_cond_nm IS '업태(세금계산서용)';
COMMENT ON COLUMN tb_erp_customer_m.biz_line_nm IS '종목(세금계산서용)';
COMMENT ON COLUMN tb_erp_customer_m.zip_cd IS '우편번호(국가기초구역번호, 숫자만). 구역을 식별하는 코드라 _cd';
COMMENT ON COLUMN tb_erp_customer_m.base_addr IS 'ADDR 도메인. 주소1: 일반 주소 전체(C-1)';
COMMENT ON COLUMN tb_erp_customer_m.detail_addr IS 'ADDR 도메인. 주소2: 세부 주소(C-1)';
COMMENT ON COLUMN tb_erp_customer_m.contact_nm IS '거래처 담당자 이름. 목록에서 가린다(REQ-ERP-003)';
COMMENT ON COLUMN tb_erp_customer_m.contact_tel IS '거래처 담당자 연락처(TEL, 숫자만). 목록에서 가린다(REQ-ERP-003)';
COMMENT ON COLUMN tb_erp_customer_m.seq IS '일련번호(PK)';
COMMENT ON COLUMN tb_erp_customer_m.customer_nm IS '거래처명(상호 또는 개인 이름)';
COMMENT ON COLUMN tb_erp_customer_m.ceo_nm IS '대표자 이름(세금계산서용). 사업자(B)만';
COMMENT ON COLUMN tb_erp_customer_m.use_yn IS '사용여부(YN_CD). 쓴 거래처는 삭제하지 않고 N';
COMMENT ON COLUMN tb_erp_customer_m.reg_id IS '등록자아이디(login_id)';
COMMENT ON COLUMN tb_erp_customer_m.reg_dt IS '등록일시(KST)';
COMMENT ON COLUMN tb_erp_customer_m.upd_id IS '수정자아이디(login_id)';
COMMENT ON COLUMN tb_erp_customer_m.upd_dt IS '수정일시(KST)';

-- ---------------------------------------------------------------------------
-- 수주사업 (거래처 1 : N 사업)
-- ---------------------------------------------------------------------------
CREATE TABLE tb_erp_business_m (
    seq            BIGINT         GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    business_no    VARCHAR(20)    NOT NULL,
    brand_nm       VARCHAR(200)   NOT NULL,
    customer_cd    VARCHAR(20)    NOT NULL,
    kickoff_date   DATE           NOT NULL,
    close_date     DATE,
    leader_id      VARCHAR(20)    NOT NULL,
    use_yn         VARCHAR(1)     NOT NULL DEFAULT 'Y',
    reg_id         VARCHAR(20)    NOT NULL,
    reg_dt         TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    upd_id         VARCHAR(20)    NOT NULL,
    upd_dt         TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_erp_business_no UNIQUE (business_no),
    CONSTRAINT ck_erp_business_use CHECK (use_yn IN ('Y', 'N')),
    CONSTRAINT ck_erp_business_close CHECK (close_date IS NULL OR close_date >= kickoff_date),
    CONSTRAINT fk_erp_business_customer FOREIGN KEY (customer_cd) REFERENCES tb_erp_customer_m (customer_cd),
    CONSTRAINT fk_erp_business_leader FOREIGN KEY (leader_id) REFERENCES tb_cm_user_m (login_id)
);

CREATE INDEX ix_erp_business_customer ON tb_erp_business_m (customer_cd);
CREATE INDEX ix_erp_business_kickoff ON tb_erp_business_m (kickoff_date);
CREATE INDEX ix_erp_business_brand ON tb_erp_business_m (brand_nm);
CREATE INDEX ix_erp_business_leader ON tb_erp_business_m (leader_id);

COMMENT ON TABLE tb_erp_business_m IS 'ERP 수주사업 마스터. 사업명 대신 브랜드로 표기(REQ-ERP-011)';
COMMENT ON COLUMN tb_erp_business_m.business_no IS '사업번호(채번 tb_cm_numbering_m). 형식(분류·매입/매출 자리) 미확정(REQ-ERP-017)';
COMMENT ON COLUMN tb_erp_business_m.brand_nm IS '브랜드(자유 입력). 목록(코드) 관리 여부 미확정';
COMMENT ON COLUMN tb_erp_business_m.customer_cd IS '대상회사(거래처)';
COMMENT ON COLUMN tb_erp_business_m.kickoff_date IS '킥오프 일자(사업 시작 기준일, KST)';
COMMENT ON COLUMN tb_erp_business_m.close_date IS '마감일자. 나중에 넣고 언제든 수정. 비면 매출 금액 집계에서 뺀다(REQ-ERP-073). 수정 권한·이력 미확정';
COMMENT ON COLUMN tb_erp_business_m.leader_id IS '사업 팀장 login_id. 사업을 등록한 사람이 팀장이 된다(서버가 등록자로 채움, 역할 LEADER 검사). 이 사업의 프로젝트 팀장도 이 사람(REQ-ERP-013·015, D-ERP-14)';
COMMENT ON COLUMN tb_erp_business_m.seq IS '일련번호(PK)';
COMMENT ON COLUMN tb_erp_business_m.use_yn IS '사용여부(YN_CD). 사용 중지는 N(논리삭제)';
COMMENT ON COLUMN tb_erp_business_m.reg_id IS '등록자아이디(login_id). 사업 팀장(leader_id)과 같음';
COMMENT ON COLUMN tb_erp_business_m.reg_dt IS '등록일시(KST)';
COMMENT ON COLUMN tb_erp_business_m.upd_id IS '수정자아이디(login_id)';
COMMENT ON COLUMN tb_erp_business_m.upd_dt IS '수정일시(KST)';

-- ---------------------------------------------------------------------------
-- 프로젝트 (사업 1 : N 프로젝트, 2단계 분류)
-- ---------------------------------------------------------------------------
CREATE TABLE tb_erp_project_m (
    seq               BIGINT         GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    project_no        VARCHAR(20)    NOT NULL,
    business_no       VARCHAR(20)    NOT NULL,
    project_nm        VARCHAR(200)   NOT NULL,
    project_cls1_tp   VARCHAR(20)    NOT NULL,
    project_cls2_tp   VARCHAR(20)    NOT NULL,
    plan_start_date   DATE           NOT NULL,
    plan_end_date     DATE           NOT NULL,
    charge_id         VARCHAR(20)    NOT NULL,
    use_yn            VARCHAR(1)     NOT NULL DEFAULT 'Y',
    reg_id            VARCHAR(20)    NOT NULL,
    reg_dt            TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    upd_id            VARCHAR(20)    NOT NULL,
    upd_dt            TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_erp_project_no UNIQUE (project_no),
    CONSTRAINT ck_erp_project_use CHECK (use_yn IN ('Y', 'N')),
    CONSTRAINT ck_erp_project_plan CHECK (plan_start_date <= plan_end_date),
    CONSTRAINT fk_erp_project_business FOREIGN KEY (business_no) REFERENCES tb_erp_business_m (business_no),
    CONSTRAINT fk_erp_project_charge FOREIGN KEY (charge_id) REFERENCES tb_cm_user_m (login_id)
);

CREATE INDEX ix_erp_project_business ON tb_erp_project_m (business_no);
CREATE INDEX ix_erp_project_plan_end ON tb_erp_project_m (plan_end_date);
CREATE INDEX ix_erp_project_charge ON tb_erp_project_m (charge_id);

COMMENT ON TABLE tb_erp_project_m IS 'ERP 프로젝트 마스터. 사업 팀장(tb_erp_business_m.leader_id)이 등록하며, 등록 때 프로젝트 견적을 함께 만든다. 사업 기간 안으로 묶는 검사는 보류(REQ-ERP-012, D-ERP-17)';
COMMENT ON COLUMN tb_erp_project_m.project_no IS '프로젝트 번호(채번 tb_cm_numbering_m). 형식 미확정(REQ-ERP-017)';
COMMENT ON COLUMN tb_erp_project_m.project_cls1_tp IS 'PROJECT_CLS1_TP: 1단계 DOM 국내, OVS 해외';
COMMENT ON COLUMN tb_erp_project_m.project_cls2_tp IS 'PROJECT_CLS2_TP: 2단계 VMD, ARCH 건축, EXHIB 전시. 허용 조합 DOM-VMD·DOM-ARCH·OVS-VMD·OVS-EXHIB(REQ-ERP-021, 서버 검사). 일반/건축은 저장하지 않고 구한다: ARCH = 건축, 나머지 = 일반. 관리팀은 바꾸지 않는다(REQ-ERP-054)';
COMMENT ON COLUMN tb_erp_project_m.plan_end_date IS '종료 예정일. 이날까지 관리팀 검수완료가 기준(REQ-ERP-019)';
COMMENT ON COLUMN tb_erp_project_m.charge_id IS '프로젝트 담당자 login_id. 팀장이 등록 때 지정. 정직원만(REQ-ERP-014, 서버 검사, D-ERP-14)';
COMMENT ON COLUMN tb_erp_project_m.seq IS '일련번호(PK)';
COMMENT ON COLUMN tb_erp_project_m.business_no IS '수주사업 번호(tb_erp_business_m.business_no)';
COMMENT ON COLUMN tb_erp_project_m.project_nm IS '프로젝트명';
COMMENT ON COLUMN tb_erp_project_m.plan_start_date IS '시작 예정일(KST)';
COMMENT ON COLUMN tb_erp_project_m.use_yn IS '사용여부(YN_CD). 사용 중지는 N(논리삭제)';
COMMENT ON COLUMN tb_erp_project_m.reg_id IS '등록자아이디(login_id). 사업 팀장';
COMMENT ON COLUMN tb_erp_project_m.reg_dt IS '등록일시(KST)';
COMMENT ON COLUMN tb_erp_project_m.upd_id IS '수정자아이디(login_id)';
COMMENT ON COLUMN tb_erp_project_m.upd_dt IS '수정일시(KST)';

-- ---------------------------------------------------------------------------
-- 견적 헤더 (프로젝트 견적 · 통합 견적)
-- ---------------------------------------------------------------------------
CREATE TABLE tb_erp_quote_m (
    seq            BIGINT          GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    quote_no       VARCHAR(20)     NOT NULL,
    quote_tp       VARCHAR(20)     NOT NULL,
    project_no     VARCHAR(20),
    customer_cd    VARCHAR(20),
    quote_sts      VARCHAR(20)     NOT NULL,
    margin_rt      NUMERIC(9, 4),
    margin_amt     NUMERIC(18, 2),
    tax_cls1_tp    VARCHAR(20),
    tax_cls2_tp    VARCHAR(20),
    use_yn         VARCHAR(1)      NOT NULL DEFAULT 'Y',
    reg_id         VARCHAR(20)     NOT NULL,
    reg_dt         TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    upd_id         VARCHAR(20)     NOT NULL,
    upd_dt         TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_erp_quote_m_no UNIQUE (quote_no),
    CONSTRAINT ck_erp_quote_m_use CHECK (use_yn IN ('Y', 'N')),
    CONSTRAINT ck_erp_quote_m_target CHECK (num_nonnulls(project_no, customer_cd) = 1),
    CONSTRAINT ck_erp_quote_m_margin CHECK (margin_rt IS NULL OR margin_rt >= 0),
    CONSTRAINT ck_erp_quote_m_margin_amt CHECK (margin_amt IS NULL OR margin_amt >= 0),
    CONSTRAINT ck_erp_quote_m_tax_cls CHECK (num_nonnulls(tax_cls1_tp, tax_cls2_tp) IN (0, 2)),
    CONSTRAINT fk_erp_quote_m_project FOREIGN KEY (project_no) REFERENCES tb_erp_project_m (project_no),
    CONSTRAINT fk_erp_quote_m_customer FOREIGN KEY (customer_cd) REFERENCES tb_erp_customer_m (customer_cd)
);

-- 프로젝트당 사용 중인 견적은 하나. 사용 중지(use_yn = N)한 견적이 있으면 새 견적을 만들 수 있다(D-ERP-19, 명명규칙 §4 4번)
CREATE UNIQUE INDEX uk_erp_quote_m_project ON tb_erp_quote_m (project_no) WHERE use_yn = 'Y';
CREATE INDEX ix_erp_quote_m_sts ON tb_erp_quote_m (quote_sts);
CREATE INDEX ix_erp_quote_m_customer ON tb_erp_quote_m (customer_cd);

COMMENT ON TABLE tb_erp_quote_m IS 'ERP 견적 헤더. 버전을 쌓지 않고 상태 이력(tb_erp_quote_h)을 남긴다. 검수완료 견적은 수정하지 않는다(REQ-ERP-050·053)';
COMMENT ON COLUMN tb_erp_quote_m.quote_no IS '견적번호(채번 tb_cm_numbering_m). 형식·통합 견적 번호 미확정(REQ-ERP-017)';
COMMENT ON COLUMN tb_erp_quote_m.quote_tp IS 'QUOTE_TP: PROJECT 프로젝트 견적, MERGE 통합 견적(REQ-ERP-061)';
COMMENT ON COLUMN tb_erp_quote_m.project_no IS '프로젝트 견적이면 필수. 사용 중인 견적은 프로젝트당 하나(부분 UNIQUE uk_erp_quote_m_project). 통합 견적이면 NULL';
COMMENT ON COLUMN tb_erp_quote_m.customer_cd IS '통합 견적의 고객사(원 견적이 모두 이 고객사). 프로젝트 견적이면 NULL(사업의 대상회사를 따른다)';
COMMENT ON COLUMN tb_erp_quote_m.quote_sts IS 'QUOTE_STS: WRITING 작성중 → CHG_DONE 담당완료(팀장 확인 요청) → LDR_DONE 팀장완료 → INSPECTED 검수완료, 팀장완료에서 SUPPL_REQ 보완요청';
COMMENT ON COLUMN tb_erp_quote_m.margin_rt IS '마진율. 저장 범위 0~100 기준 퍼센트 값(15 = 15%, 100 초과 허용). 견적 전체에 한 번(라인별 없음). 바뀔 때마다 tb_erp_quote_margin_h에 남긴다. 적용 시점·입력자 미확정';
COMMENT ON COLUMN tb_erp_quote_m.margin_amt IS '마진 금액. 매출 라인과 따로 관리한다(매출 라인을 바꾸지 않음, D-ERP-13). 기본 계산 = 원가(매입 공급가액 합계) × 마진율 / 100. 원 단위 절삭 여부·직접 수정 허용 여부 미확정';
COMMENT ON COLUMN tb_erp_quote_m.tax_cls1_tp IS '세금신고 분류 1단계(PROJECT_CLS1_TP: DOM 국내, OVS 해외). 검수완료 때 프로젝트 분류를 복사한다. 관리팀은 바꾸지 않는다. 통합 견적은 NULL(집계는 원 견적만, D-ERP-16)';
COMMENT ON COLUMN tb_erp_quote_m.tax_cls2_tp IS '세금신고 분류 2단계(PROJECT_CLS2_TP: VMD, ARCH 건축, EXHIB 전시). tax_cls1_tp와 함께 채운다(D-ERP-16)';
COMMENT ON COLUMN tb_erp_quote_m.seq IS '일련번호(PK)';
COMMENT ON COLUMN tb_erp_quote_m.use_yn IS '사용여부(YN_CD). 사용 중지는 N(논리삭제)';
COMMENT ON COLUMN tb_erp_quote_m.reg_id IS '등록자아이디(login_id)';
COMMENT ON COLUMN tb_erp_quote_m.reg_dt IS '등록일시(KST)';
COMMENT ON COLUMN tb_erp_quote_m.upd_id IS '수정자아이디(login_id)';
COMMENT ON COLUMN tb_erp_quote_m.upd_dt IS '수정일시(KST)';

-- ---------------------------------------------------------------------------
-- 견적 라인 (한 견적에 매입·매출 함께)
-- ---------------------------------------------------------------------------
CREATE TABLE tb_erp_quote_line_d (
    seq            BIGINT          GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    quote_no       VARCHAR(20)     NOT NULL,
    line_tp        VARCHAR(20)     NOT NULL,
    item_cd        VARCHAR(20)     NOT NULL,
    line_desc      VARCHAR(1000),
    spec_nm        VARCHAR(200),
    line_qty       NUMERIC(18, 4),
    unit_amt       NUMERIC(18, 2),
    supply_amt     NUMERIC(18, 2)  NOT NULL,
    vat_amt        NUMERIC(18, 2)  NOT NULL,
    customer_cd    VARCHAR(20),
    slip_no        VARCHAR(20),
    sort_ord       INT             NOT NULL DEFAULT 0,
    use_yn         VARCHAR(1)      NOT NULL DEFAULT 'Y',
    reg_id         VARCHAR(20)     NOT NULL,
    reg_dt         TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    upd_id         VARCHAR(20)     NOT NULL,
    upd_dt         TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT ck_erp_quote_line_use CHECK (use_yn IN ('Y', 'N')),
    CONSTRAINT ck_erp_quote_line_qty CHECK (line_qty IS NULL OR line_qty >= 0),
    CONSTRAINT ck_erp_quote_line_sort CHECK (sort_ord >= 0),
    CONSTRAINT fk_erp_quote_line_quote FOREIGN KEY (quote_no) REFERENCES tb_erp_quote_m (quote_no),
    CONSTRAINT fk_erp_quote_line_customer FOREIGN KEY (customer_cd) REFERENCES tb_erp_customer_m (customer_cd)
);

CREATE INDEX ix_erp_quote_line_quote ON tb_erp_quote_line_d (quote_no, sort_ord);
CREATE INDEX ix_erp_quote_line_customer ON tb_erp_quote_line_d (customer_cd);
CREATE INDEX ix_erp_quote_line_item ON tb_erp_quote_line_d (item_cd);

COMMENT ON TABLE tb_erp_quote_line_d IS 'ERP 견적 라인(매입·매출). 매입은 담당자·팀장, 매출은 팀장급 이상이 작성(프로젝트 등록 때부터 가능). 매출 라인은 역할이 정직원(EMP)뿐인 사용자에게 조회 응답에서도 뺀다(REQ-ERP-062, 서버 검사, D-ERP-17). 삭제는 use_yn=N';
COMMENT ON COLUMN tb_erp_quote_line_d.line_tp IS 'LINE_TP: PURCHASE 매입, SALES 매출. 항목의 구분과 같아야 한다(서버 검사)';
COMMENT ON COLUMN tb_erp_quote_line_d.item_cd IS '매입·매출 항목 코드. 항목 테이블(P1-13)을 만들 때 FK를 건다';
COMMENT ON COLUMN tb_erp_quote_line_d.line_desc IS '세부 내용';
COMMENT ON COLUMN tb_erp_quote_line_d.spec_nm IS '규격';
COMMENT ON COLUMN tb_erp_quote_line_d.line_qty IS '수량(선택). 단위는 미확정(REQ-ERP-036)';
COMMENT ON COLUMN tb_erp_quote_line_d.unit_amt IS '단가(선택). 수량·단가가 있으면 공급가액 기본값 = 수량 × 단가(REQ-ERP-033). 음수(할인·차감 라인) 허용 여부 미확정';
COMMENT ON COLUMN tb_erp_quote_line_d.supply_amt IS '공급가액. 세부목록이 있으면 세부 합계(직접 수정 불가, REQ-ERP-056). 공급가액 수정 허용은 미확정(Q-18). 음수(할인·차감 라인) 허용 여부 미확정';
COMMENT ON COLUMN tb_erp_quote_line_d.vat_amt IS '부가세. 기본값을 두지 않는다(빠뜨린 입력이 면세 0으로 저장되지 않게). 부가세 구분(과세·면세 등)·음수 허용 여부 미확정(Q-15)';
COMMENT ON COLUMN tb_erp_quote_line_d.customer_cd IS '거래처(매입 라인 = 매입처, 매출 라인 = 매출처)';
COMMENT ON COLUMN tb_erp_quote_line_d.slip_no IS '전표번호. 관리팀만 입력·수정(REQ-ERP-063, 서버 검사). 회계 프로그램 전표번호 형식·길이 미확정(E-7), 지금은 _no 규칙 20자';
COMMENT ON COLUMN tb_erp_quote_line_d.seq IS '일련번호(PK)';
COMMENT ON COLUMN tb_erp_quote_line_d.quote_no IS '견적번호(tb_erp_quote_m.quote_no)';
COMMENT ON COLUMN tb_erp_quote_line_d.sort_ord IS '견적 안 라인 표시 순서(작은 값이 먼저)';
COMMENT ON COLUMN tb_erp_quote_line_d.use_yn IS '사용여부(YN_CD). 라인 삭제는 N';
COMMENT ON COLUMN tb_erp_quote_line_d.reg_id IS '등록자아이디(login_id)';
COMMENT ON COLUMN tb_erp_quote_line_d.reg_dt IS '등록일시(KST)';
COMMENT ON COLUMN tb_erp_quote_line_d.upd_id IS '수정자아이디(login_id)';
COMMENT ON COLUMN tb_erp_quote_line_d.upd_dt IS '수정일시(KST)';

-- ---------------------------------------------------------------------------
-- 견적 상태 이력 (append only: use_yn·upd_* 없음)
-- ---------------------------------------------------------------------------
CREATE TABLE tb_erp_quote_h (
    seq              BIGINT          GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    quote_no         VARCHAR(20)     NOT NULL,
    prev_quote_sts   VARCHAR(20),
    quote_sts        VARCHAR(20)     NOT NULL,
    suppl_tp         VARCHAR(20),
    action_desc      VARCHAR(1000),
    reg_id           VARCHAR(20)     NOT NULL,
    reg_dt           TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_erp_quote_h_quote FOREIGN KEY (quote_no) REFERENCES tb_erp_quote_m (quote_no)
);

-- 검수완료 일시 등 상태별 일시를 이력에서 구한다(헤더에 중복 저장하지 않음, REQ-ERP-019)
CREATE INDEX ix_erp_quote_h_quote ON tb_erp_quote_h (quote_no, quote_sts);

COMMENT ON TABLE tb_erp_quote_h IS 'ERP 견적 상태 변경 이력(추가만). 누가 = reg_id, 언제 = reg_dt';
COMMENT ON COLUMN tb_erp_quote_h.prev_quote_sts IS '바뀌기 전 상태(QUOTE_STS). 견적 생성 행은 NULL';
COMMENT ON COLUMN tb_erp_quote_h.quote_sts IS '바뀐 뒤 상태(QUOTE_STS)';
COMMENT ON COLUMN tb_erp_quote_h.suppl_tp IS 'SUPPL_TP: 보완요청 유형 SUPPL 보완, RECLASS 분류 재작성. 보완요청(SUPPL_REQ)일 때만';
COMMENT ON COLUMN tb_erp_quote_h.action_desc IS '사유. 보완요청이면 필수(서버 검사)';
COMMENT ON COLUMN tb_erp_quote_h.seq IS '일련번호(PK)';
COMMENT ON COLUMN tb_erp_quote_h.quote_no IS '견적번호(tb_erp_quote_m.quote_no)';
COMMENT ON COLUMN tb_erp_quote_h.reg_id IS '상태를 바꾼 사람 login_id';
COMMENT ON COLUMN tb_erp_quote_h.reg_dt IS '상태 변경 일시(KST)';

-- ---------------------------------------------------------------------------
-- 견적 마진 이력 (append only: use_yn·upd_* 없음)
-- ---------------------------------------------------------------------------
CREATE TABLE tb_erp_quote_margin_h (
    seq            BIGINT          GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    quote_no       VARCHAR(20)     NOT NULL,
    margin_rt      NUMERIC(9, 4),
    margin_amt     NUMERIC(18, 2),
    reg_id         VARCHAR(20)     NOT NULL,
    reg_dt         TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT ck_erp_quote_margin_rt CHECK (margin_rt IS NULL OR margin_rt >= 0),
    CONSTRAINT ck_erp_quote_margin_amt CHECK (margin_amt IS NULL OR margin_amt >= 0),
    CONSTRAINT fk_erp_quote_margin_quote FOREIGN KEY (quote_no) REFERENCES tb_erp_quote_m (quote_no)
);

CREATE INDEX ix_erp_quote_margin_quote ON tb_erp_quote_margin_h (quote_no, reg_dt);

COMMENT ON TABLE tb_erp_quote_margin_h IS 'ERP 견적 마진 변경 이력(추가만). 마진율·마진 금액이 바뀔 때마다 바뀐 뒤 값을 한 행 남긴다. 누가 = reg_id, 언제 = reg_dt(REQ-ERP-057, D-ERP-15)';
COMMENT ON COLUMN tb_erp_quote_margin_h.margin_rt IS '바뀐 뒤 마진율(0~100 기준 퍼센트, tb_erp_quote_m.margin_rt와 같은 범위). 지운 경우 NULL';
COMMENT ON COLUMN tb_erp_quote_margin_h.margin_amt IS '바뀐 뒤 마진 금액. 지운 경우 NULL';
COMMENT ON COLUMN tb_erp_quote_margin_h.seq IS '일련번호(PK)';
COMMENT ON COLUMN tb_erp_quote_margin_h.quote_no IS '견적번호(tb_erp_quote_m.quote_no)';
COMMENT ON COLUMN tb_erp_quote_margin_h.reg_id IS '마진을 바꾼 사람 login_id';
COMMENT ON COLUMN tb_erp_quote_margin_h.reg_dt IS '마진 변경 일시(KST)';

-- ---------------------------------------------------------------------------
-- 통합 견적 연결 (통합 견적 ↔ 원 견적)
-- ---------------------------------------------------------------------------
CREATE TABLE tb_erp_quote_merge_s (
    seq               BIGINT         GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    merge_quote_no    VARCHAR(20)    NOT NULL,
    origin_quote_no   VARCHAR(20)    NOT NULL,
    use_yn            VARCHAR(1)     NOT NULL DEFAULT 'Y',
    reg_id            VARCHAR(20)    NOT NULL,
    reg_dt            TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    upd_id            VARCHAR(20)    NOT NULL,
    upd_dt            TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_erp_quote_merge UNIQUE (merge_quote_no, origin_quote_no),
    CONSTRAINT ck_erp_quote_merge_use CHECK (use_yn IN ('Y', 'N')),
    CONSTRAINT ck_erp_quote_merge_self CHECK (merge_quote_no <> origin_quote_no),
    CONSTRAINT fk_erp_quote_merge_merge FOREIGN KEY (merge_quote_no) REFERENCES tb_erp_quote_m (quote_no),
    CONSTRAINT fk_erp_quote_merge_origin FOREIGN KEY (origin_quote_no) REFERENCES tb_erp_quote_m (quote_no)
);

CREATE INDEX ix_erp_quote_merge_origin ON tb_erp_quote_merge_s (origin_quote_no);

COMMENT ON TABLE tb_erp_quote_merge_s IS 'ERP 통합 견적 ↔ 원 견적 연결. 원 견적은 2건 이상, 모두 담당완료(CHG_DONE, 팀장 확인 요청) 이후 상태, 같은 고객사(서버 검사, D-ERP-18). 집계에는 원 견적만 넣는다(REQ-ERP-061)';
COMMENT ON COLUMN tb_erp_quote_merge_s.merge_quote_no IS '통합 견적(quote_tp = MERGE)';
COMMENT ON COLUMN tb_erp_quote_merge_s.origin_quote_no IS '원 견적(quote_tp = PROJECT, 담당완료 이후 상태). 여러 통합 견적에 들어갈 수 있는지 미확정';
COMMENT ON COLUMN tb_erp_quote_merge_s.seq IS '일련번호(PK)';
COMMENT ON COLUMN tb_erp_quote_merge_s.use_yn IS '사용여부(YN_CD). 연결 해제는 N';
COMMENT ON COLUMN tb_erp_quote_merge_s.reg_id IS '등록자아이디(login_id)';
COMMENT ON COLUMN tb_erp_quote_merge_s.reg_dt IS '등록일시(KST)';
COMMENT ON COLUMN tb_erp_quote_merge_s.upd_id IS '수정자아이디(login_id)';
COMMENT ON COLUMN tb_erp_quote_merge_s.upd_dt IS '수정일시(KST)';
