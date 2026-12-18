-- 공통코드 그룹 + 상세.
-- 설계: docs/common-tables-design.md §2 · 규칙: docs/db-naming-rules.md (코드 도메인 CD20 = VARCHAR(20))

CREATE TABLE tb_cm_code_m (
    seq          BIGINT        GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    group_cd     VARCHAR(20)   NOT NULL,
    group_nm     VARCHAR(50)   NOT NULL,
    use_yn       VARCHAR(1)    NOT NULL DEFAULT 'Y',
    reg_id       VARCHAR(20)   NOT NULL,
    reg_dt       TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    upd_id       VARCHAR(20)   NOT NULL,
    upd_dt       TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_cm_code_m_group UNIQUE (group_cd),
    CONSTRAINT ck_cm_code_m_use CHECK (use_yn IN ('Y', 'N'))
);

CREATE TABLE tb_cm_code_d (
    seq          BIGINT        GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    group_cd     VARCHAR(20)   NOT NULL,
    code_cd      VARCHAR(20)   NOT NULL,
    code_nm      VARCHAR(50)   NOT NULL,
    code_desc    VARCHAR(1000),
    sort_ord     INT           NOT NULL DEFAULT 0,
    use_yn       VARCHAR(1)    NOT NULL DEFAULT 'Y',
    reg_id       VARCHAR(20)   NOT NULL,
    reg_dt       TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    upd_id       VARCHAR(20)   NOT NULL,
    upd_dt       TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_cm_code_d_group_code UNIQUE (group_cd, code_cd),
    CONSTRAINT ck_cm_code_d_use CHECK (use_yn IN ('Y', 'N')),
    CONSTRAINT fk_cm_code_d_group FOREIGN KEY (group_cd) REFERENCES tb_cm_code_m (group_cd)
);

CREATE INDEX ix_cm_code_d_group ON tb_cm_code_d (group_cd);

COMMENT ON TABLE tb_cm_code_m IS '공통코드 그룹 마스터. 수용: YN_CD·SYS_CD·EMP_TP·ROLE_TP·LANG_TP, QUOTE_STS·APPR_STS(업무시드 Out of scope). 보류: MENU_TP·AUDIT_TP. MODULE_TP·USE_YN 금지';
COMMENT ON TABLE tb_cm_code_d IS '공통코드 상세';
COMMENT ON COLUMN tb_cm_code_d.code_desc IS '코드 부가 설명. NULL 허용. code_nm과 구분';
