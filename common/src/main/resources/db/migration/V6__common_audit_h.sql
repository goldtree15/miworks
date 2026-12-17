-- DRAFT: audit log (append-only). Do not apply to production until design review.
-- Design: Project store docs/common-tables-design.md §5
-- Exception: no use_yn / upd_id / upd_dt (history, tamper resistance)

CREATE TABLE tb_cm_audit_h (
    seq               BIGINT         GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    log_dt            TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    login_id          VARCHAR(20),
    action_cd         CHAR(10)       NOT NULL,
    menu_cd           CHAR(10),
    req_uri           VARCHAR(300),
    target_type_cd    CHAR(10),
    target_id         VARCHAR(50),
    target_login_id   VARCHAR(20),
    changed_cols      VARCHAR(500),
    reason            VARCHAR(200),
    row_cnt           INT,
    result_cd         CHAR(10)       NOT NULL DEFAULT 'SUCCESS',
    pi_yn             CHAR(1)        NOT NULL DEFAULT 'N',
    ip_addr           VARCHAR(45),
    user_agent        VARCHAR(300),
    reg_id            VARCHAR(20),
    reg_dt            TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT ck_cm_audit_pi CHECK (pi_yn IN ('Y', 'N'))
);

CREATE INDEX ix_cm_audit_log_dt ON tb_cm_audit_h (log_dt);
CREATE INDEX ix_cm_audit_login_dt ON tb_cm_audit_h (login_id, log_dt);
CREATE INDEX ix_cm_audit_target_login_dt ON tb_cm_audit_h (target_login_id, log_dt);
CREATE INDEX ix_cm_audit_action_dt ON tb_cm_audit_h (action_cd, log_dt);
CREATE INDEX ix_cm_audit_pi ON tb_cm_audit_h (log_dt) WHERE pi_yn = 'Y';

COMMENT ON TABLE tb_cm_audit_h IS '감사 로그. INSERT/SELECT only. 개인정보 값 미저장';
COMMENT ON COLUMN tb_cm_audit_h.changed_cols IS '변경 컬럼명만. 값 금지';
COMMENT ON COLUMN tb_cm_audit_h.pi_yn IS '개인정보 접근 여부 (VIEW_PI/UNMASK 등)';
COMMENT ON COLUMN tb_cm_audit_h.action_cd IS '감사 행위 코드. 공통코드 그룹명(AUDIT_TP 등)은 보류(미확정·재검토)';
