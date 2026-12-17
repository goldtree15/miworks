-- DRAFT: homepage inquiry master. (공통코드 시드는 data/V3__hp_inquiry_code.sql로 분리)
-- Design: Project store docs/homepage-inquiry-table-design.md
-- Depends on: V3 tb_cm_code_m / tb_cm_code_d (PR #2 common tables).
-- Do not apply to production until design review.
-- Out of scope: inquiry API, inbox UI, attachments.

-- ---------------------------------------------------------------------------
-- 1) tb_hp_inquiry_m
-- ---------------------------------------------------------------------------
CREATE TABLE tb_hp_inquiry_m (
    seq              BIGINT         GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    inquiry_no       VARCHAR(20)    NOT NULL,
    lang_tp          CHAR(10)       NOT NULL,
    company_nm       VARCHAR(100),
    contact_nm       VARCHAR(100)   NOT NULL,
    contact_tel      VARCHAR(20)    NOT NULL,
    email            VARCHAR(100)   NOT NULL,
    region_nm        VARCHAR(100),
    inquiry_tp       CHAR(10)       NOT NULL,
    budget_desc      VARCHAR(100),
    hope_desc        VARCHAR(200),
    inquiry_desc     VARCHAR(2000)  NOT NULL,
    consent_yn       CHAR(1)        NOT NULL,
    consent_dt       TIMESTAMP      NOT NULL,
    consent_ver      VARCHAR(20),
    inquiry_st       CHAR(10)       NOT NULL DEFAULT 'REQ',
    expire_dt        DATE,
    pi_del_yn        CHAR(1)        NOT NULL DEFAULT 'N',
    use_yn           CHAR(1)        NOT NULL DEFAULT 'Y',
    reg_id           VARCHAR(20)    NOT NULL,
    reg_dt           TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    upd_id           VARCHAR(20)    NOT NULL,
    upd_dt           TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_hp_inquiry_no UNIQUE (inquiry_no),
    CONSTRAINT ck_hp_inquiry_consent CHECK (consent_yn IN ('Y', 'N')),
    CONSTRAINT ck_hp_inquiry_pi_del CHECK (pi_del_yn IN ('Y', 'N')),
    CONSTRAINT ck_hp_inquiry_use CHECK (use_yn IN ('Y', 'N'))
);

CREATE INDEX ix_hp_inquiry_st ON tb_hp_inquiry_m (inquiry_st);
CREATE INDEX ix_hp_inquiry_lang ON tb_hp_inquiry_m (lang_tp);
CREATE INDEX ix_hp_inquiry_reg_dt ON tb_hp_inquiry_m (reg_dt);
CREATE INDEX ix_hp_inquiry_expire ON tb_hp_inquiry_m (expire_dt);
CREATE INDEX ix_hp_inquiry_pi_expire ON tb_hp_inquiry_m (pi_del_yn, expire_dt);

COMMENT ON TABLE tb_hp_inquiry_m IS '홈페이지 문의접수 마스터. 문의자≠사내 로그인 사용자. 첨부·API Out of scope';
COMMENT ON COLUMN tb_hp_inquiry_m.inquiry_no IS '접수번호. 채번 규칙은 앱(미확정)';
COMMENT ON COLUMN tb_hp_inquiry_m.lang_tp IS 'LANG_TP: KO/EN (제출 화면 언어)';
COMMENT ON COLUMN tb_hp_inquiry_m.inquiry_tp IS 'INQ_TP: VMD/POPUP/EXHIB/GRAPHIC/VIDEO/ETC';
COMMENT ON COLUMN tb_hp_inquiry_m.inquiry_st IS 'INQ_ST: REQ요청/RECV접수/REPLY회신/HOLD보류';
COMMENT ON COLUMN tb_hp_inquiry_m.consent_yn IS 'YN_CD. 제출 시 Y 필수';
COMMENT ON COLUMN tb_hp_inquiry_m.consent_dt IS '개인정보 수집·이용 동의 일시';
COMMENT ON COLUMN tb_hp_inquiry_m.consent_ver IS '동의 문구·처리방침 버전. 문구 미확정 시 NULL';
COMMENT ON COLUMN tb_hp_inquiry_m.expire_dt IS 'REPLY(처리완료)일+1년. 도래 시 연락처 등 PII 삭제 후 pi_del_yn=Y';
COMMENT ON COLUMN tb_hp_inquiry_m.pi_del_yn IS 'YN_CD. 개인정보(이름·연락처·이메일 등) 파기 여부';
COMMENT ON COLUMN tb_hp_inquiry_m.inquiry_desc IS '문의 본문. DESC 도메인 확장(2000). 파기 후에도 통계용 유지(PII 제거 전제)';
COMMENT ON COLUMN tb_hp_inquiry_m.reg_id IS '공개 제출 시 HP_GUEST (가정)';
