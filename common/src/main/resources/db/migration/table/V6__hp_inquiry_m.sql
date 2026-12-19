-- 홈페이지 문의 접수 마스터. (공통코드 시드는 data/V2__hp_inquiry_code.sql)
-- 설계: docs/homepage-inquiry-table-design.md · 규칙: docs/db-naming-rules.md
-- 선행: table/V2 tb_cm_code_m / tb_cm_code_d
-- 첨부는 table/V9(tb_cm_file_m, tb_hp_inquiry_file_s). Out of scope: 그룹웨어 문의함.

CREATE TABLE tb_hp_inquiry_m (
    seq              BIGINT         GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    inquiry_no       VARCHAR(20)    NOT NULL,
    lang_tp          VARCHAR(20)    NOT NULL,
    company_nm       VARCHAR(100),
    contact_nm       VARCHAR(100)   NOT NULL,
    contact_tel      VARCHAR(20)    NOT NULL,
    email            VARCHAR(254)   NOT NULL,
    region_nm        VARCHAR(100),
    inquiry_tp       VARCHAR(20)    NOT NULL,
    budget_desc      VARCHAR(1000),
    hope_desc        VARCHAR(1000),
    inquiry_cont     VARCHAR(4000)  NOT NULL,
    consent_yn       VARCHAR(1)     NOT NULL,
    consent_dt       TIMESTAMP      NOT NULL,
    consent_ver      VARCHAR(20),
    inquiry_sts      VARCHAR(20)    NOT NULL DEFAULT 'REQ',
    expire_date      DATE,
    pi_del_yn        VARCHAR(1)     NOT NULL DEFAULT 'N',
    use_yn           VARCHAR(1)     NOT NULL DEFAULT 'Y',
    reg_id           VARCHAR(20)    NOT NULL,
    reg_dt           TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    upd_id           VARCHAR(20)    NOT NULL,
    upd_dt           TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_hp_inquiry_no UNIQUE (inquiry_no),
    CONSTRAINT ck_hp_inquiry_consent CHECK (consent_yn IN ('Y', 'N')),
    CONSTRAINT ck_hp_inquiry_pi_del CHECK (pi_del_yn IN ('Y', 'N')),
    CONSTRAINT ck_hp_inquiry_use CHECK (use_yn IN ('Y', 'N'))
);

CREATE INDEX ix_hp_inquiry_sts ON tb_hp_inquiry_m (inquiry_sts);
CREATE INDEX ix_hp_inquiry_lang ON tb_hp_inquiry_m (lang_tp);
CREATE INDEX ix_hp_inquiry_reg_dt ON tb_hp_inquiry_m (reg_dt);
CREATE INDEX ix_hp_inquiry_expire ON tb_hp_inquiry_m (expire_date);
CREATE INDEX ix_hp_inquiry_pi_expire ON tb_hp_inquiry_m (pi_del_yn, expire_date);

COMMENT ON TABLE tb_hp_inquiry_m IS '홈페이지 문의접수 마스터. 문의자≠사내 로그인 사용자. 첨부는 tb_hp_inquiry_file_s로 연결';
COMMENT ON COLUMN tb_hp_inquiry_m.inquiry_no IS '접수번호. INQ-YYYYMMDD-NNNN(제안·미확정), 공통 채번 tb_cm_numbering_m(numbering_tp=INQ)';
COMMENT ON COLUMN tb_hp_inquiry_m.lang_tp IS 'LANG_TP: KO/EN (제출 화면 언어)';
COMMENT ON COLUMN tb_hp_inquiry_m.inquiry_tp IS 'INQ_TP: VMD/POPUP/EXHIB/GRAPHIC/VIDEO/ETC';
COMMENT ON COLUMN tb_hp_inquiry_m.inquiry_sts IS 'INQ_STS: REQ요청/RECV접수/REPLY회신/HOLD보류';
COMMENT ON COLUMN tb_hp_inquiry_m.consent_yn IS 'YN_CD. 제출 시 Y 필수';
COMMENT ON COLUMN tb_hp_inquiry_m.consent_dt IS '개인정보 수집·이용 동의 일시(KST)';
COMMENT ON COLUMN tb_hp_inquiry_m.consent_ver IS '동의 문구·처리방침 버전(VER). 문구 미확정 시 NULL';
COMMENT ON COLUMN tb_hp_inquiry_m.expire_date IS 'REPLY(처리완료)일+1년. 도래 시 연락처 등 PII 삭제 후 pi_del_yn=Y';
COMMENT ON COLUMN tb_hp_inquiry_m.pi_del_yn IS 'YN_CD. 개인정보(이름·연락처·이메일 등) 파기 여부';
COMMENT ON COLUMN tb_hp_inquiry_m.inquiry_cont IS '문의 본문(_cont, VARCHAR(4000)). 파기 후에도 통계용 유지(PII 제거 전제)';
COMMENT ON COLUMN tb_hp_inquiry_m.reg_id IS '공개 제출 시 HP_GUEST (가정)';
COMMENT ON COLUMN tb_hp_inquiry_m.seq IS '일련번호(PK)';
COMMENT ON COLUMN tb_hp_inquiry_m.company_nm IS '문의자 회사명(선택). 개인정보 파기 대상';
COMMENT ON COLUMN tb_hp_inquiry_m.contact_nm IS '문의자 이름. 개인정보 파기 대상';
COMMENT ON COLUMN tb_hp_inquiry_m.contact_tel IS '문의자 연락처(TEL, 숫자만). 개인정보 파기 대상';
COMMENT ON COLUMN tb_hp_inquiry_m.email IS '문의자 이메일(EMAIL 도메인). 개인정보 파기 대상';
COMMENT ON COLUMN tb_hp_inquiry_m.region_nm IS '지역(선택)';
COMMENT ON COLUMN tb_hp_inquiry_m.budget_desc IS '예산(선택, 자유 입력)';
COMMENT ON COLUMN tb_hp_inquiry_m.hope_desc IS '희망 일정(선택, 자유 입력)';
COMMENT ON COLUMN tb_hp_inquiry_m.use_yn IS '사용여부(YN_CD). 사용 중지는 N(논리삭제)';
COMMENT ON COLUMN tb_hp_inquiry_m.reg_dt IS '등록일시(KST). 문의 제출 일시';
COMMENT ON COLUMN tb_hp_inquiry_m.upd_id IS '수정자아이디(login_id). 공개 제출 행은 reg_id와 같음';
COMMENT ON COLUMN tb_hp_inquiry_m.upd_dt IS '수정일시(KST)';
