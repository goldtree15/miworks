-- 공통 사용자 마스터(로그인·권한).
-- 설계: docs/common-tables-design.md §1 · 규칙: docs/db-naming-rules.md
-- 이름: tb_{cm}_{user}_{m}. 일시는 KST(Asia/Seoul) 벽시계 시각.
-- 2026-12-19 통합: 직전 비밀번호(옛 table/V9), ID·비밀번호 찾기 컬럼(옛 table/V11)을 이 CREATE에 합쳤다.
--   사원 테이블이 아직 없어 사번·휴대전화를 사용자 마스터에 둔다. 사원관리 슬라이스에서 사원 테이블이 생기면 이전 여부를 다시 정한다.
--   비밀번호류는 단방향 해시만 저장한다(평문 금지).

CREATE TABLE tb_cm_user_m (
    seq                      BIGINT         GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    login_id                 VARCHAR(20)    NOT NULL,
    password_hash            VARCHAR(255)   NOT NULL,
    prev_password_hash       VARCHAR(255),
    temp_password_hash       VARCHAR(255),
    temp_password_expire_dt  TIMESTAMP,
    user_nm                  VARCHAR(100)   NOT NULL,
    emp_no                   VARCHAR(20),
    dept_cd                  VARCHAR(20),
    email                    VARCHAR(254),
    mobile_tel               VARCHAR(20),
    pw_init_yn               VARCHAR(1)     NOT NULL DEFAULT 'Y',
    pw_chg_dt                TIMESTAMP,
    login_fail_cnt           INT            NOT NULL DEFAULT 0,
    lock_yn                  VARCHAR(1)     NOT NULL DEFAULT 'N',
    lock_dt                  TIMESTAMP,
    last_login_dt            TIMESTAMP,
    use_yn                   VARCHAR(1)     NOT NULL DEFAULT 'Y',
    reg_id                   VARCHAR(20)    NOT NULL,
    reg_dt                   TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    upd_id                   VARCHAR(20)    NOT NULL,
    upd_dt                   TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_cm_user_login UNIQUE (login_id),
    CONSTRAINT ck_cm_user_pw_init CHECK (pw_init_yn IN ('Y', 'N')),
    CONSTRAINT ck_cm_user_lock CHECK (lock_yn IN ('Y', 'N')),
    CONSTRAINT ck_cm_user_use CHECK (use_yn IN ('Y', 'N'))
);

CREATE INDEX ix_cm_user_use ON tb_cm_user_m (use_yn);
CREATE INDEX ix_cm_user_dept ON tb_cm_user_m (dept_cd);
CREATE INDEX ix_cm_user_lock ON tb_cm_user_m (lock_yn);
CREATE INDEX ix_cm_user_last_login ON tb_cm_user_m (last_login_dt);
-- 사번은 사람마다 하나(재입사하면 새 사번·새 계정, REQ-GW-002). 비어 있는 값은 중복 검사에서 뺀다.
CREATE UNIQUE INDEX uk_cm_user_emp_no ON tb_cm_user_m (emp_no) WHERE emp_no IS NOT NULL;
CREATE INDEX ix_cm_user_mobile_tel ON tb_cm_user_m (mobile_tel);

COMMENT ON TABLE tb_cm_user_m IS '공통 사용자 마스터(로그인·권한). 사원관리 확장 컬럼은 Out of scope';
COMMENT ON COLUMN tb_cm_user_m.seq IS '일련번호(PK)';
COMMENT ON COLUMN tb_cm_user_m.login_id IS '로그인 아이디(최대 20자, UNIQUE)';
COMMENT ON COLUMN tb_cm_user_m.password_hash IS '단방향 해시만(HASH). 평문 금지. 정책: 8자+영문+특수문자+숫자(앱 검증)';
COMMENT ON COLUMN tb_cm_user_m.prev_password_hash IS '직전 비밀번호 해시(재사용 금지 검사용). 평문 금지';
COMMENT ON COLUMN tb_cm_user_m.temp_password_hash IS '비밀번호 찾기로 발급한 임시 비밀번호 해시. 평문 금지. 비밀번호를 바꾸거나 기존 비밀번호로 로그인하면 지운다';
COMMENT ON COLUMN tb_cm_user_m.temp_password_expire_dt IS '임시 비밀번호 만료 일시(KST). 지나면 임시 비밀번호로 로그인할 수 없다';
COMMENT ON COLUMN tb_cm_user_m.user_nm IS '사용자 이름';
COMMENT ON COLUMN tb_cm_user_m.emp_no IS '사번(직원 구분 + 입사 연도 2자리 + 순번 3자리, 예 E26001). ID 찾기 본인 확인용';
COMMENT ON COLUMN tb_cm_user_m.dept_cd IS '부서코드. 지금은 코드만 보관, 부서 마스터 FK는 조직 슬라이스에서';
COMMENT ON COLUMN tb_cm_user_m.email IS 'EMAIL 도메인 VARCHAR(254)';
COMMENT ON COLUMN tb_cm_user_m.mobile_tel IS '휴대전화 번호(숫자만, TEL 도메인). 임시 비밀번호·ID 문자 발송 대상. 개인정보(민감) — 로그·URL 금지, 화면은 가림';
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
