-- 역할, 역할-메뉴, 사용자-역할, 사용자-모듈 사용권한.
-- 설계: docs/common-tables-design.md §4 · 규칙: docs/db-naming-rules.md
-- 선행: table/V2 tb_cm_user_m, table/V4 tb_cm_menu_m

CREATE TABLE tb_cm_role_m (
    seq          BIGINT        GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    role_cd      VARCHAR(20)   NOT NULL,
    role_nm      VARCHAR(50)   NOT NULL,
    role_desc    VARCHAR(1000),
    use_yn       VARCHAR(1)    NOT NULL DEFAULT 'Y',
    reg_id       VARCHAR(20)   NOT NULL,
    reg_dt       TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    upd_id       VARCHAR(20)   NOT NULL,
    upd_dt       TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_cm_role_cd UNIQUE (role_cd),
    CONSTRAINT ck_cm_role_use CHECK (use_yn IN ('Y', 'N'))
);

CREATE TABLE tb_cm_role_menu_s (
    seq          BIGINT        GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    role_cd      VARCHAR(20)   NOT NULL,
    menu_cd      VARCHAR(20)   NOT NULL,
    read_yn      VARCHAR(1)    NOT NULL DEFAULT 'Y',
    create_yn    VARCHAR(1)    NOT NULL DEFAULT 'N',
    update_yn    VARCHAR(1)    NOT NULL DEFAULT 'N',
    delete_yn    VARCHAR(1)    NOT NULL DEFAULT 'N',
    use_yn       VARCHAR(1)    NOT NULL DEFAULT 'Y',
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
    role_cd      VARCHAR(20)   NOT NULL,
    use_yn       VARCHAR(1)    NOT NULL DEFAULT 'Y',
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
    module_cd       VARCHAR(20)    NOT NULL,
    start_date      DATE           NOT NULL DEFAULT CURRENT_DATE,
    end_date        DATE,
    grant_desc      VARCHAR(1000)  NOT NULL,
    grant_id        VARCHAR(20)    NOT NULL,
    grant_dt        TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    revoke_id       VARCHAR(20),
    revoke_dt       TIMESTAMP,
    revoke_desc     VARCHAR(1000),
    use_yn          VARCHAR(1)     NOT NULL DEFAULT 'Y',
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

-- 사용자+모듈당 회수되지 않은 할당은 1건
CREATE UNIQUE INDEX uk_cm_user_module_active
    ON tb_cm_user_module_s (login_id, module_cd)
    WHERE revoke_dt IS NULL;

CREATE INDEX ix_cm_user_module_module ON tb_cm_user_module_s (module_cd, revoke_dt);

COMMENT ON TABLE tb_cm_role_m IS '역할: ADMIN=시스템어드민(시스템관리 포함) | MGR=회사관리자계층(시스템관리 제외, IT어드민과 별개념) | EXT|CONTR|EMP|LEADER|MGMT. SUPER/ADMIN_OP 없음';
COMMENT ON COLUMN tb_cm_role_m.seq IS '일련번호(PK)';
COMMENT ON COLUMN tb_cm_role_m.role_cd IS '역할 코드(ROLE_TP와 같은 값, UNIQUE)';
COMMENT ON COLUMN tb_cm_role_m.role_nm IS '역할명';
COMMENT ON COLUMN tb_cm_role_m.role_desc IS '역할 설명';
COMMENT ON COLUMN tb_cm_role_m.use_yn IS '사용여부(YN_CD). 사용 중지는 N(논리삭제)';
COMMENT ON COLUMN tb_cm_role_m.reg_id IS '등록자아이디(login_id)';
COMMENT ON COLUMN tb_cm_role_m.reg_dt IS '등록일시(KST)';
COMMENT ON COLUMN tb_cm_role_m.upd_id IS '수정자아이디(login_id)';
COMMENT ON COLUMN tb_cm_role_m.upd_dt IS '수정일시(KST)';
COMMENT ON TABLE tb_cm_role_menu_s IS '역할-메뉴 CRUD 권한';
COMMENT ON COLUMN tb_cm_role_menu_s.seq IS '일련번호(PK)';
COMMENT ON COLUMN tb_cm_role_menu_s.role_cd IS '역할 코드(tb_cm_role_m.role_cd)';
COMMENT ON COLUMN tb_cm_role_menu_s.menu_cd IS '메뉴 코드(tb_cm_menu_m.menu_cd)';
COMMENT ON COLUMN tb_cm_role_menu_s.read_yn IS '조회 권한 여부(YN_CD)';
COMMENT ON COLUMN tb_cm_role_menu_s.create_yn IS '등록 권한 여부(YN_CD)';
COMMENT ON COLUMN tb_cm_role_menu_s.update_yn IS '수정 권한 여부(YN_CD)';
COMMENT ON COLUMN tb_cm_role_menu_s.delete_yn IS '삭제 권한 여부(YN_CD)';
COMMENT ON COLUMN tb_cm_role_menu_s.use_yn IS '사용여부(YN_CD). 사용 중지는 N(논리삭제)';
COMMENT ON COLUMN tb_cm_role_menu_s.reg_id IS '등록자아이디(login_id)';
COMMENT ON COLUMN tb_cm_role_menu_s.reg_dt IS '등록일시(KST)';
COMMENT ON COLUMN tb_cm_role_menu_s.upd_id IS '수정자아이디(login_id)';
COMMENT ON COLUMN tb_cm_role_menu_s.upd_dt IS '수정일시(KST)';
COMMENT ON TABLE tb_cm_user_role_s IS '사용자-역할';
COMMENT ON COLUMN tb_cm_user_role_s.seq IS '일련번호(PK)';
COMMENT ON COLUMN tb_cm_user_role_s.login_id IS '사용자 로그인 아이디(tb_cm_user_m.login_id)';
COMMENT ON COLUMN tb_cm_user_role_s.role_cd IS '역할 코드(tb_cm_role_m.role_cd)';
COMMENT ON COLUMN tb_cm_user_role_s.use_yn IS '사용여부(YN_CD). 사용 중지는 N(논리삭제)';
COMMENT ON COLUMN tb_cm_user_role_s.reg_id IS '등록자아이디(login_id)';
COMMENT ON COLUMN tb_cm_user_role_s.reg_dt IS '등록일시(KST)';
COMMENT ON COLUMN tb_cm_user_role_s.upd_id IS '수정자아이디(login_id)';
COMMENT ON COLUMN tb_cm_user_role_s.upd_dt IS '수정일시(KST)';
COMMENT ON TABLE tb_cm_user_module_s IS '사용자-모듈 사용권한 할당(Q-131). 회수 시 행 유지';
COMMENT ON COLUMN tb_cm_user_module_s.module_cd IS '공통코드 SYS_CD 재참조(CM/GW/ERP/HP). MODULE_TP·AUTH_MODULE 폐기 — 별도 모듈 그룹 금지';
COMMENT ON COLUMN tb_cm_user_module_s.grant_desc IS '부여 사유(_desc, VARCHAR(1000))';
COMMENT ON COLUMN tb_cm_user_module_s.revoke_desc IS '회수 사유(_desc, VARCHAR(1000))';
COMMENT ON COLUMN tb_cm_user_module_s.seq IS '일련번호(PK)';
COMMENT ON COLUMN tb_cm_user_module_s.login_id IS '권한을 받는 사용자 로그인 아이디(tb_cm_user_m.login_id)';
COMMENT ON COLUMN tb_cm_user_module_s.start_date IS '사용 시작일(KST)';
COMMENT ON COLUMN tb_cm_user_module_s.end_date IS '사용 종료일(KST). NULL이면 기한 없음. 시작일 이후여야 함';
COMMENT ON COLUMN tb_cm_user_module_s.grant_id IS '부여한 사람 login_id';
COMMENT ON COLUMN tb_cm_user_module_s.grant_dt IS '부여 일시(KST)';
COMMENT ON COLUMN tb_cm_user_module_s.revoke_id IS '회수한 사람 login_id. 회수 전 NULL';
COMMENT ON COLUMN tb_cm_user_module_s.revoke_dt IS '회수 일시(KST). NULL이면 사용 중인 할당(사용자+모듈당 1건)';
COMMENT ON COLUMN tb_cm_user_module_s.use_yn IS '사용여부(YN_CD). 사용 중지는 N(논리삭제)';
COMMENT ON COLUMN tb_cm_user_module_s.reg_id IS '등록자아이디(login_id)';
COMMENT ON COLUMN tb_cm_user_module_s.reg_dt IS '등록일시(KST)';
COMMENT ON COLUMN tb_cm_user_module_s.upd_id IS '수정자아이디(login_id)';
COMMENT ON COLUMN tb_cm_user_module_s.upd_dt IS '수정일시(KST)';
