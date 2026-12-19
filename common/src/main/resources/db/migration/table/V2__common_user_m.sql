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
COMMENT ON COLUMN tb_cm_user_m.seq IS '일련번호(PK)';
COMMENT ON COLUMN tb_cm_user_m.login_id IS '로그인 아이디(최대 20자, UNIQUE)';
COMMENT ON COLUMN tb_cm_user_m.user_nm IS '사용자 이름';
COMMENT ON COLUMN tb_cm_user_m.dept_cd IS '부서코드. 지금은 코드만 보관, 부서 마스터 FK는 조직 슬라이스에서';
COMMENT ON COLUMN tb_cm_user_m.pw_init_yn IS '초기 비밀번호 변경 필요 여부(YN_CD). Y면 본인 변경 전까지 인증 API 외 사용 불가(D-AUTH-6)';
COMMENT ON COLUMN tb_cm_user_m.pw_chg_dt IS '비밀번호 변경 일시(KST). 90일 지나면 변경 알람(D-AUTH-7)';
COMMENT ON COLUMN tb_cm_user_m.login_fail_cnt IS '연속 로그인 실패 횟수. 5회면 잠금, 성공 시 0(D-AUTH-3)';
COMMENT ON COLUMN tb_cm_user_m.lock_yn IS '계정 잠금 여부(YN_CD). 자동 해제 없음(D-AUTH-3)';
COMMENT ON COLUMN tb_cm_user_m.lock_dt IS '계정 잠금 일시(KST)';
COMMENT ON COLUMN tb_cm_user_m.last_login_dt IS '마지막 로그인 일시(KST)';
COMMENT ON COLUMN tb_cm_user_m.use_yn IS '사용여부(YN_CD). 사용 중지는 N(논리삭제)';
COMMENT ON COLUMN tb_cm_user_m.reg_id IS '등록자아이디(login_id)';
COMMENT ON COLUMN tb_cm_user_m.reg_dt IS '등록일시(KST)';
COMMENT ON COLUMN tb_cm_user_m.upd_id IS '수정자아이디(login_id)';
COMMENT ON COLUMN tb_cm_user_m.upd_dt IS '수정일시(KST)';
