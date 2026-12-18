-- 공통 메뉴 트리.
-- 설계: docs/common-tables-design.md §3 · 규칙: docs/db-naming-rules.md

CREATE TABLE tb_cm_menu_m (
    seq             BIGINT         GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    menu_cd         VARCHAR(20)    NOT NULL,
    menu_nm         VARCHAR(200)   NOT NULL,
    upper_menu_cd   VARCHAR(20),
    sys_cd          VARCHAR(20)    NOT NULL,
    menu_uri        VARCHAR(300),
    sort_ord        INT            NOT NULL DEFAULT 0,
    use_yn          VARCHAR(1)     NOT NULL DEFAULT 'Y',
    reg_id          VARCHAR(20)    NOT NULL,
    reg_dt          TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    upd_id          VARCHAR(20)    NOT NULL,
    upd_dt          TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_cm_menu_cd UNIQUE (menu_cd),
    CONSTRAINT ck_cm_menu_use CHECK (use_yn IN ('Y', 'N')),
    CONSTRAINT fk_cm_menu_upper FOREIGN KEY (upper_menu_cd) REFERENCES tb_cm_menu_m (menu_cd)
);

CREATE INDEX ix_cm_menu_sys_sort ON tb_cm_menu_m (sys_cd, sort_ord);
CREATE INDEX ix_cm_menu_upper ON tb_cm_menu_m (upper_menu_cd);

COMMENT ON TABLE tb_cm_menu_m IS '공통 메뉴 마스터(트리). sys_cd = 공통코드 SYS_CD(CM/GW/ERP/HP). 모듈 할당 module_cd도 동일 SYS_CD 재참조';
COMMENT ON COLUMN tb_cm_menu_m.menu_uri IS '프론트 라우트 경로(URI 도메인 VARCHAR(300)). NULL이면 펼침 그룹';
