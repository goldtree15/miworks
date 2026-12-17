-- 테스트 시드 사용자(data/V2) 초기 비밀번호 설정.
-- data/V2의 자리표시 값({REPLACE_WITH_ARGON2ID_OR_BCRYPT_HASH})인 행만 바꾼다. 이미 설정·변경된 비밀번호는 건드리지 않는다.
-- 값은 bcrypt 해시만 둔다(평문 금지). 평문은 저장소 밖에서 공유한다.
-- pw_init_yn='Y'를 유지하므로 첫 로그인 때 비밀번호를 반드시 바꿔야 한다.
-- 주의: 공유 개발·운영 DB에 이 시드 계정이 들어가면 첫 로그인 전까지 알려진 비밀번호다. 운영 오픈 전에 계정 정리 방법을 정한다(미확정).
UPDATE tb_cm_user_m
   SET password_hash = '{bcrypt}$2a$10$JObRuikHNwWYGiPnUSFMYu5xverwEqI0lZxPjINifRc3S/GkFbh36',
       pw_init_yn    = 'Y',
       upd_id        = 'admin',
       upd_dt        = CURRENT_TIMESTAMP
 WHERE login_id IN ('admin', 'emp01', 'emp02', 'lead01', 'lead02', 'mgmt01', 'super01')
   AND password_hash LIKE '{REPLACE%';
