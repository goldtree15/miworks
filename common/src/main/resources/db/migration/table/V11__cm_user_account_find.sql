-- ID 찾기·비밀번호 찾기(임시 비밀번호 문자 발송)를 위한 사용자 컬럼 추가.
-- 사원 테이블이 아직 없어 사번·휴대전화를 사용자 마스터에 둔다. 사원관리 슬라이스에서 사원 테이블이 생기면 이전 여부를 다시 정한다.
-- 임시 비밀번호는 단방향 해시만 저장한다(평문 금지). 기존 비밀번호는 그대로 두고 따로 저장한다.
ALTER TABLE tb_cm_user_m
    ADD COLUMN emp_no                 VARCHAR(20),
    ADD COLUMN mobile_tel             VARCHAR(20),
    ADD COLUMN temp_password_hash     VARCHAR(255),
    ADD COLUMN temp_password_expire_dt TIMESTAMP;

-- 사번은 사람마다 하나(재입사하면 새 사번·새 계정, REQ-GW-002). 비어 있는 값은 중복 검사에서 뺀다.
CREATE UNIQUE INDEX uk_cm_user_emp_no ON tb_cm_user_m (emp_no) WHERE emp_no IS NOT NULL;
CREATE INDEX ix_cm_user_mobile_tel ON tb_cm_user_m (mobile_tel);

COMMENT ON COLUMN tb_cm_user_m.emp_no IS '사번(직원 구분 + 입사 연도 2자리 + 순번 3자리, 예 E26001). ID 찾기 본인 확인용';
COMMENT ON COLUMN tb_cm_user_m.mobile_tel IS '휴대전화 번호(숫자만, TEL 도메인). 임시 비밀번호·ID 문자 발송 대상. 개인정보(민감) — 로그·URL 금지, 화면은 가림';
COMMENT ON COLUMN tb_cm_user_m.temp_password_hash IS '비밀번호 찾기로 발급한 임시 비밀번호 해시. 평문 금지. 비밀번호를 바꾸거나 기존 비밀번호로 로그인하면 지운다';
COMMENT ON COLUMN tb_cm_user_m.temp_password_expire_dt IS '임시 비밀번호 만료 일시(KST). 지나면 임시 비밀번호로 로그인할 수 없다';
