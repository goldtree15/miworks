-- DRAFT: role, role-menu, user-role, user-module auth. Do not apply to production until design review.
-- Design: Project store docs/common-tables-design.md §4
-- Depends on: V2 tb_cm_user_m, V4 tb_cm_menu_m

CREATE TABLE tb_cm_role_m (
    seq          BIGINT        GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    role_cd      CHAR(10)      NOT NULL,
    role_nm      VARCHAR(50)   NOT NULL,
    role_desc    VARCHAR(1000),
    use_yn       CHAR(1)       NOT NULL DEFAULT 'Y',
    reg_id       VARCHAR(20)   NOT NULL,
    reg_dt       TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    upd_id       VARCHAR(20)   NOT NULL,
    upd_dt       TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_cm_role_cd UNIQUE (role_cd),
    CONSTRAINT ck_cm_role_use CHECK (use_yn IN ('Y', 'N'))
);

CREATE TABLE tb_cm_role_menu_s (
    seq          BIGINT        GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    role_cd      CHAR(10)      NOT NULL,
    menu_cd      CHAR(10)      NOT NULL,
    read_yn      CHAR(1)       NOT NULL DEFAULT 'Y',
    create_yn    CHAR(1)       NOT NULL DEFAULT 'N',
    update_yn    CHAR(1)       NOT NULL DEFAULT 'N',
    delete_yn    CHAR(1)       NOT NULL DEFAULT 'N',
    use_yn       CHAR(1)       NOT NULL DEFAULT 'Y',
    reg_id       VARCHAR(20)   NOT NULL,
    reg_dt       TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    upd_id       VARCHAR(20)   NOT NULL,
    upd_dt       TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_cm_role_menu UNIQUE (role_cd, menu_cd),
    CONSTRAINT ck_cm_role_menu_read CHECK (read_yn IN ('Y', 'N')),
    CONSTRAINT ck_cm_role_menu_create CHECK (create_yn IN ('Y', 'N')),
    CONSTRAINT ck_cm_role_menu_update CHECK (update_yn IN ('Y', 'N')),
    CONSTRAINT ck_cm_role_menu_delete CHECK (delete_yn IN ('Y', 'N')),
    CONSTRAINT ck_cm_role_menu_use CHECK (use_yn IN ('Y', 'N')),
    CONSTRAINT fk_cm_role_menu_role FOREIGN KEY (role_cd) REFERENCES tb_cm_role_m (role_cd),
    CONSTRAINT fk_cm_role_menu_menu FOREIGN KEY (menu_cd) REFERENCES tb_cm_menu_m (menu_cd)
);

CREATE INDEX ix_cm_role_menu_menu ON tb_cm_role_menu_s (menu_cd);

CREATE TABLE tb_cm_user_role_s (
    seq          BIGINT        GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    login_id     VARCHAR(20)   NOT NULL,
    role_cd      CHAR(10)      NOT NULL,
    use_yn       CHAR(1)       NOT NULL DEFAULT 'Y',
    reg_id       VARCHAR(20)   NOT NULL,
    reg_dt       TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    upd_id       VARCHAR(20)   NOT NULL,
    upd_dt       TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_cm_user_role UNIQUE (login_id, role_cd),
    CONSTRAINT ck_cm_user_role_use CHECK (use_yn IN ('Y', 'N')),
    CONSTRAINT fk_cm_user_role_user FOREIGN KEY (login_id) REFERENCES tb_cm_user_m (login_id),
    CONSTRAINT fk_cm_user_role_role FOREIGN KEY (role_cd) REFERENCES tb_cm_role_m (role_cd)
);

CREATE INDEX ix_cm_user_role_role ON tb_cm_user_role_s (role_cd);

CREATE TABLE tb_cm_user_module_s (
    seq             BIGINT         GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    login_id        VARCHAR(20)    NOT NULL,
    module_cd       CHAR(10)       NOT NULL,
    start_date      DATE           NOT NULL DEFAULT CURRENT_DATE,
    end_date        DATE,
    grant_reason    VARCHAR(200)   NOT NULL,
    grant_id        VARCHAR(20)    NOT NULL,
    grant_dt        TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    revoke_id       VARCHAR(20),
    revoke_dt       TIMESTAMP,
    revoke_reason   VARCHAR(200),
    use_yn          CHAR(1)        NOT NULL DEFAULT 'Y',
    reg_id          VARCHAR(20)    NOT NULL,
    reg_dt          TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    upd_id          VARCHAR(20)    NOT NULL,
    upd_dt          TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT ck_cm_user_module_period CHECK (end_date IS NULL OR end_date >= start_date),
    CONSTRAINT ck_cm_user_module_use CHECK (use_yn IN ('Y', 'N')),
    CONSTRAINT fk_cm_user_module_user FOREIGN KEY (login_id) REFERENCES tb_cm_user_m (login_id),
    CONSTRAINT fk_cm_user_module_grant FOREIGN KEY (grant_id) REFERENCES tb_cm_user_m (login_id),
    CONSTRAINT fk_cm_user_module_revoke FOREIGN KEY (revoke_id) REFERENCES tb_cm_user_m (login_id)
);

-- One active (non-revoked) assignment per user+module
CREATE UNIQUE INDEX uk_cm_user_module_active
    ON tb_cm_user_module_s (login_id, module_cd)
    WHERE revoke_dt IS NULL;

CREATE INDEX ix_cm_user_module_module ON tb_cm_user_module_s (module_cd, revoke_dt);

COMMENT ON TABLE tb_cm_role_m IS '역할: ADMIN=시스템어드민(시스템관리 포함) | MGR=회사관리자계층(시스템관리 제외, IT어드민과 별개념) | EXT|CONTR|EMP|LEADER|MGMT. SUPER/ADMIN_OP 없음';
COMMENT ON TABLE tb_cm_role_menu_s IS '역할-메뉴 CRUD 권한';
COMMENT ON TABLE tb_cm_user_role_s IS '사용자-역할';
COMMENT ON TABLE tb_cm_user_module_s IS '사용자-모듈 사용권한 할당(Q-131). 회수 시 행 유지';
COMMENT ON COLUMN tb_cm_user_module_s.module_cd IS '공통코드 SYS_CD 재참조(CM/GW/ERP/HP). MODULE_TP·AUTH_MODULE 폐기 — 별도 모듈 그룹 금지';
