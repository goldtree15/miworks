-- 공통 사용자 마스터(로그인·권한).
-- 설계: docs/common-tables-design.md §1 · 규칙: docs/db-naming-rules.md
-- 이름: tb_{cm}_{user}_{m}. 일시는 KST(Asia/Seoul) 벽시계 시각.

CREATE TABLE tb_cm_user_m (
    seq              BIGINT         GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    login_id         VARCHAR(20)    NOT NULL,
    password_hash    VARCHAR(255)   NOT NULL,
    user_nm          VARCHAR(100)   NOT NULL,
    dept_cd          VARCHAR(20),
    email            VARCHAR(254),
    pw_init_yn       VARCHAR(1)     NOT NULL DEFAULT 'Y',
    pw_chg_dt        TIMESTAMP,
    login_fail_cnt   INT            NOT NULL DEFAULT 0,
    lock_yn          VARCHAR(1)     NOT NULL DEFAULT 'N',
    lock_dt          TIMESTAMP,
    last_login_dt    TIMESTAMP,
    use_yn           VARCHAR(1)     NOT NULL DEFAULT 'Y',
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
COMMENT ON COLUMN tb_cm_user_m.password_hash IS '단방향 해시만(HASH). 평문 금지. 정책: 8자+영문+특수문자+숫자(앱 검증)';
COMMENT ON COLUMN tb_cm_user_m.email IS 'EMAIL 도메인 VARCHAR(254)';
