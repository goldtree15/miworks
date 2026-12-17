-- 로그인 백엔드: 직전 비밀번호 재사용 금지(Q-115)를 위한 컬럼 추가.
-- 값은 단방향 해시만 저장한다(평문 금지). 비밀번호를 바꿀 때 이전 password_hash를 옮겨 담는다.
ALTER TABLE tb_cm_user_m
    ADD COLUMN prev_password_hash VARCHAR(255);

COMMENT ON COLUMN tb_cm_user_m.prev_password_hash IS '직전 비밀번호 해시(재사용 금지 검사용). 평문 금지';
