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
COMMENT ON COLUMN tb_cm_code_m.seq IS '일련번호(PK)';
COMMENT ON COLUMN tb_cm_code_m.group_cd IS '공통코드 그룹(CD20, UNIQUE). 예 ROLE_TP';
COMMENT ON COLUMN tb_cm_code_m.group_nm IS '공통코드 그룹명';
COMMENT ON COLUMN tb_cm_code_m.use_yn IS '사용여부(YN_CD). 사용 중지는 N(논리삭제)';
COMMENT ON COLUMN tb_cm_code_m.reg_id IS '등록자아이디(login_id)';
COMMENT ON COLUMN tb_cm_code_m.reg_dt IS '등록일시(KST)';
COMMENT ON COLUMN tb_cm_code_m.upd_id IS '수정자아이디(login_id)';
COMMENT ON COLUMN tb_cm_code_m.upd_dt IS '수정일시(KST)';
COMMENT ON TABLE tb_cm_code_d IS '공통코드 상세';
COMMENT ON COLUMN tb_cm_code_d.code_desc IS '코드 부가 설명. NULL 허용. code_nm과 구분';
COMMENT ON COLUMN tb_cm_code_d.seq IS '일련번호(PK)';
COMMENT ON COLUMN tb_cm_code_d.group_cd IS '공통코드 그룹(tb_cm_code_m.group_cd)';
COMMENT ON COLUMN tb_cm_code_d.code_cd IS '공통코드(그룹 안 코드 값, CD20). 그룹과 함께 UNIQUE';
COMMENT ON COLUMN tb_cm_code_d.code_nm IS '코드명(화면 표시 이름)';
COMMENT ON COLUMN tb_cm_code_d.sort_ord IS '정렬 순서(작은 값이 먼저)';
COMMENT ON COLUMN tb_cm_code_d.use_yn IS '사용여부(YN_CD). 사용 중지는 N(논리삭제)';
COMMENT ON COLUMN tb_cm_code_d.reg_id IS '등록자아이디(login_id)';
COMMENT ON COLUMN tb_cm_code_d.reg_dt IS '등록일시(KST)';
COMMENT ON COLUMN tb_cm_code_d.upd_id IS '수정자아이디(login_id)';
COMMENT ON COLUMN tb_cm_code_d.upd_dt IS '수정일시(KST)';
