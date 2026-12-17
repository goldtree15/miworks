-- DRAFT: homepage inquiry master + INQ_ST / INQ_TP / LANG_TP seed.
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

-- ---------------------------------------------------------------------------
-- 2) Seed: LANG_TP (KO/EN) — glossary 상세 미확정 → 홈페이지용 제안
-- ---------------------------------------------------------------------------
INSERT INTO tb_cm_code_m (group_cd, group_nm, use_yn, reg_id, upd_id)
SELECT 'LANG_TP', '언어', 'Y', 'admin', 'admin'
WHERE NOT EXISTS (
    SELECT 1 FROM tb_cm_code_m WHERE group_cd = 'LANG_TP'
);

INSERT INTO tb_cm_code_d (group_cd, code_cd, code_nm, code_desc, sort_ord, use_yn, reg_id, upd_id)
SELECT v.group_cd, v.code_cd, v.code_nm, v.code_desc, v.sort_ord, 'Y', 'admin', 'admin'
FROM (
    VALUES
        ('LANG_TP', 'KO', '한국어', '홈페이지·시스템 기본', 10),
        ('LANG_TP', 'EN', 'English', '해외 영업용 영문', 20)
) AS v(group_cd, code_cd, code_nm, code_desc, sort_ord)
WHERE NOT EXISTS (
    SELECT 1 FROM tb_cm_code_d d
    WHERE d.group_cd = v.group_cd AND d.code_cd = v.code_cd
);

-- ---------------------------------------------------------------------------
-- 3) Seed: INQ_ST — 요청·접수·회신·보류
-- ---------------------------------------------------------------------------
INSERT INTO tb_cm_code_m (group_cd, group_nm, use_yn, reg_id, upd_id)
SELECT 'INQ_ST', '문의처리상태', 'Y', 'admin', 'admin'
WHERE NOT EXISTS (
    SELECT 1 FROM tb_cm_code_m WHERE group_cd = 'INQ_ST'
);

INSERT INTO tb_cm_code_d (group_cd, code_cd, code_nm, code_desc, sort_ord, use_yn, reg_id, upd_id)
SELECT v.group_cd, v.code_cd, v.code_nm, v.code_desc, v.sort_ord, 'Y', 'admin', 'admin'
FROM (
    VALUES
        ('INQ_ST', 'REQ',   '요청', '홈페이지 폼 제출', 10),
        ('INQ_ST', 'RECV',  '접수', '담당자 접수·확인', 20),
        ('INQ_ST', 'REPLY', '회신', '답장 완료(처리완료). expire_dt 기산', 30),
        ('INQ_ST', 'HOLD',  '보류', '처리 보류', 40)
) AS v(group_cd, code_cd, code_nm, code_desc, sort_ord)
WHERE NOT EXISTS (
    SELECT 1 FROM tb_cm_code_d d
    WHERE d.group_cd = v.group_cd AND d.code_cd = v.code_cd
);

-- ---------------------------------------------------------------------------
-- 4) Seed: INQ_TP — contact 폼 문의 유형
-- ---------------------------------------------------------------------------
INSERT INTO tb_cm_code_m (group_cd, group_nm, use_yn, reg_id, upd_id)
SELECT 'INQ_TP', '문의유형', 'Y', 'admin', 'admin'
WHERE NOT EXISTS (
    SELECT 1 FROM tb_cm_code_m WHERE group_cd = 'INQ_TP'
);

INSERT INTO tb_cm_code_d (group_cd, code_cd, code_nm, code_desc, sort_ord, use_yn, reg_id, upd_id)
SELECT v.group_cd, v.code_cd, v.code_nm, v.code_desc, v.sort_ord, 'Y', 'admin', 'admin'
FROM (
    VALUES
        ('INQ_TP', 'VMD',     'VMD',       'EN: VMD', 10),
        ('INQ_TP', 'POPUP',   '팝업스토어', 'EN: Pop-up store', 20),
        ('INQ_TP', 'EXHIB',   '전시',       'EN: Exhibition', 30),
        ('INQ_TP', 'GRAPHIC', '그래픽',     'EN: Graphic', 40),
        ('INQ_TP', 'VIDEO',   '영상',       'EN: Video', 50),
        ('INQ_TP', 'ETC',     '기타',       'EN: Other', 60)
) AS v(group_cd, code_cd, code_nm, code_desc, sort_ord)
WHERE NOT EXISTS (
    SELECT 1 FROM tb_cm_code_d d
    WHERE d.group_cd = v.group_cd AND d.code_cd = v.code_cd
);
