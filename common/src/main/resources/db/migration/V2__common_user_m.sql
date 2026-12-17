-- DRAFT: common user master (login / auth). Do not apply to production until design review.
-- Design: Project store docs/common-tables-design.md §1
-- Naming: tb_{cm}_{user}_{m}

CREATE TABLE tb_cm_user_m (
    seq              BIGINT         GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    login_id         VARCHAR(20)    NOT NULL,
    password_hash    VARCHAR(255)   NOT NULL,
    user_nm          VARCHAR(100)   NOT NULL,
    dept_cd          CHAR(10),
    email            VARCHAR(100),
    pw_init_yn       CHAR(1)        NOT NULL DEFAULT 'Y',
    pw_chg_dt        TIMESTAMP,
    login_fail_cnt   INT            NOT NULL DEFAULT 0,
    lock_yn          CHAR(1)        NOT NULL DEFAULT 'N',
    lock_dt          TIMESTAMP,
    last_login_dt    TIMESTAMP,
    use_yn           CHAR(1)        NOT NULL DEFAULT 'Y',
    reg_id           VARCHAR(20)    NOT NULL,
    reg_dt           TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    upd_id           VARCHAR(20)    NOT NULL,
    upd_dt           TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_cm_user_login UNIQUE (login_id),
    CONSTRAINT ck_cm_user_pw_init CHECK (pw_init_yn IN ('Y', 'N')),
    CONSTRAINT ck_cm_user_lock CHECK (lock_yn IN ('Y', 'N')),
    CONSTRAINT ck_cm_user_use CHECK (use_yn IN ('Y', 'N'))
);

CREATE INDEX ix_cm_user_use ON tb_cm_user_m (use_yn);
CREATE INDEX ix_cm_user_dept ON tb_cm_user_m (dept_cd);
CREATE INDEX ix_cm_user_lock ON tb_cm_user_m (lock_yn);
CREATE INDEX ix_cm_user_last_login ON tb_cm_user_m (last_login_dt);

COMMENT ON TABLE tb_cm_user_m IS '공통 사용자 마스터(로그인·권한). 사원관리 확장 컬럼은 Out of scope';
COMMENT ON COLUMN tb_cm_user_m.password_hash IS '단방향 해시만. 평문 금지. 정책: 8자+영문+특수문자+숫자(앱 검증)';
