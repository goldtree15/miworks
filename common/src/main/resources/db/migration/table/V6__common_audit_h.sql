-- 감사 로그(추가 전용).
-- 설계: docs/common-tables-design.md §5 · 규칙: docs/db-naming-rules.md §3.1
-- 이력 테이블(_h): use_yn / upd_id / upd_dt 없음. 발생 일시는 reg_dt(KST) 하나만 쓴다.

CREATE TABLE tb_cm_audit_h (
    seq               BIGINT         GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    login_id          VARCHAR(20),
    action_cd         VARCHAR(20)    NOT NULL,
    menu_cd           VARCHAR(20),
    req_uri           VARCHAR(300),
    target_tp         VARCHAR(20),
    target_key        VARCHAR(50),
    target_login_id   VARCHAR(20),
    changed_cols      VARCHAR(500),
    action_desc       VARCHAR(1000),
    row_cnt           INT,
    result_cd         VARCHAR(20)    NOT NULL DEFAULT 'SUCCESS',
    pi_yn             VARCHAR(1)     NOT NULL DEFAULT 'N',
    ip_addr           VARCHAR(45),
    user_agent        VARCHAR(300),
    reg_id            VARCHAR(20)    NOT NULL,
    reg_dt            TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT ck_cm_audit_pi CHECK (pi_yn IN ('Y', 'N'))
);

CREATE INDEX ix_cm_audit_reg_dt ON tb_cm_audit_h (reg_dt);
CREATE INDEX ix_cm_audit_login_dt ON tb_cm_audit_h (login_id, reg_dt);
CREATE INDEX ix_cm_audit_target_login_dt ON tb_cm_audit_h (target_login_id, reg_dt);
CREATE INDEX ix_cm_audit_action_dt ON tb_cm_audit_h (action_cd, reg_dt);
CREATE INDEX ix_cm_audit_pi ON tb_cm_audit_h (reg_dt) WHERE pi_yn = 'Y';

COMMENT ON TABLE tb_cm_audit_h IS '감사 로그. INSERT/SELECT only. 개인정보 값 미저장';
COMMENT ON COLUMN tb_cm_audit_h.changed_cols IS '변경 컬럼명만. 값 금지';
COMMENT ON COLUMN tb_cm_audit_h.action_desc IS '행위 사유(실패 사유 코드 등). 값·개인정보 금지';
COMMENT ON COLUMN tb_cm_audit_h.target_tp IS '대상 유형(예 USER)';
COMMENT ON COLUMN tb_cm_audit_h.target_key IS '대상 키(KEY50). 로그인 아이디가 아닌 키';
COMMENT ON COLUMN tb_cm_audit_h.pi_yn IS '개인정보 접근 여부 (VIEW_PI/UNMASK 등)';
COMMENT ON COLUMN tb_cm_audit_h.action_cd IS '감사 행위 코드. 공통코드 그룹명(AUDIT_TP 등)은 보류(미확정·재검토)';
COMMENT ON COLUMN tb_cm_audit_h.reg_id IS '행위자 login_id. 로그인 전 행위(없는 ID 로그인 실패 등)는 ANONYMOUS';
COMMENT ON COLUMN tb_cm_audit_h.reg_dt IS '행위 발생 일시(KST)';
