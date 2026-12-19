-- 테스트·개발용 시드: roles, stub menus, users, user-role, role-menu, module auth.
-- Design: Project store docs/common-tables-design.md §9
-- Grades: ADMIN = system admin (incl. system-mgmt menus)
--         MGR   = company manager hierarchy (biz/org); NOT system admin; no system-mgmt menus
--         EXT | CONTR | EMP | LEADER | MGMT
-- SUPER removed. lead02 → MGR. super01 → EXT.
-- Do not apply to production. Replace password_hash placeholders before login tests.
-- Password policy (app-enforced): >=8 chars, must include letter + digit + special.
-- Plaintext passwords MUST NOT appear in this file (hash/placeholder only).

-- ---------------------------------------------------------------------------
-- 1) Roles (7)
-- ---------------------------------------------------------------------------
INSERT INTO tb_cm_role_m (role_cd, role_nm, role_desc, use_yn, reg_id, upd_id)
VALUES
    ('ADMIN',  '시스템어드민', 'IT·시스템 관리자. 시스템 관리 메뉴 포함 전 메뉴·기능', 'Y', 'admin', 'admin'),
    ('MGR',    '관리자',         '회사 관리자 계층(업무·조직). 시스템 어드민과 다른 개념. 시스템 관리 메뉴 제외 전권. (권리자=오타)', 'Y', 'admin', 'admin'),
    ('EXT',    '외주직원',       '사원종류 X와 동일 축. 허용 메뉴만', 'Y', 'admin', 'admin'),
    ('CONTR',  '계약직원',       '사원종류 C와 동일 축', 'Y', 'admin', 'admin'),
    ('EMP',    '정직원',         '사원종류 E와 동일 축', 'Y', 'admin', 'admin'),
    ('LEADER', '팀장',           '팀장·관리담당 역할 등급', 'Y', 'admin', 'admin'),
    ('MGMT',   '관리팀',         '관리팀(≠관리자 MGR). ERP 검수 등', 'Y', 'admin', 'admin');

-- ---------------------------------------------------------------------------
-- 2) Stub menus — CM_HOME = system-admin surface (ADMIN only)
-- ---------------------------------------------------------------------------
INSERT INTO tb_cm_menu_m (menu_cd, menu_nm, upper_menu_cd, sys_cd, menu_uri, sort_ord, use_yn, reg_id, upd_id)
VALUES
    ('CM_HOME',  '시스템관리홈', NULL, 'CM',  '/cm',  10, 'Y', 'admin', 'admin'),
    ('GW_HOME',  '그룹웨어홈',   NULL, 'GW',  '/gw',  20, 'Y', 'admin', 'admin'),
    ('ERP_HOME', 'ERP홈',        NULL, 'ERP', '/erp', 30, 'Y', 'admin', 'admin');

-- ---------------------------------------------------------------------------
-- 3) Users (7)
-- ---------------------------------------------------------------------------
INSERT INTO tb_cm_user_m (
    login_id, password_hash, user_nm, dept_cd, email,
    pw_init_yn, login_fail_cnt, lock_yn, use_yn, reg_id, upd_id
) VALUES
    ('admin',   '{REPLACE_WITH_ARGON2ID_OR_BCRYPT_HASH}', '시스템어드민',   NULL, NULL, 'Y', 0, 'N', 'Y', 'admin', 'admin'),
    ('emp01',   '{REPLACE_WITH_ARGON2ID_OR_BCRYPT_HASH}', '정직원테스트01',   NULL, NULL, 'Y', 0, 'N', 'Y', 'admin', 'admin'),
    ('emp02',   '{REPLACE_WITH_ARGON2ID_OR_BCRYPT_HASH}', '계약직원테스트',   NULL, NULL, 'Y', 0, 'N', 'Y', 'admin', 'admin'),
    ('lead01',  '{REPLACE_WITH_ARGON2ID_OR_BCRYPT_HASH}', '팀장테스트01',     NULL, NULL, 'Y', 0, 'N', 'Y', 'admin', 'admin'),
    ('lead02',  '{REPLACE_WITH_ARGON2ID_OR_BCRYPT_HASH}', '회사관리자테스트', NULL, NULL, 'Y', 0, 'N', 'Y', 'admin', 'admin'),
    ('mgmt01',  '{REPLACE_WITH_ARGON2ID_OR_BCRYPT_HASH}', '관리팀테스트',     NULL, NULL, 'Y', 0, 'N', 'Y', 'admin', 'admin'),
    ('super01', '{REPLACE_WITH_ARGON2ID_OR_BCRYPT_HASH}', '외주직원테스트',   NULL, NULL, 'Y', 0, 'N', 'Y', 'admin', 'admin');

-- ---------------------------------------------------------------------------
-- 4) User ↔ role (lead02 → MGR)
-- ---------------------------------------------------------------------------
INSERT INTO tb_cm_user_role_s (login_id, role_cd, use_yn, reg_id, upd_id)
VALUES
    ('admin',   'ADMIN',  'Y', 'admin', 'admin'),
    ('emp01',   'EMP',    'Y', 'admin', 'admin'),
    ('emp02',   'CONTR',  'Y', 'admin', 'admin'),
    ('lead01',  'LEADER', 'Y', 'admin', 'admin'),
    ('lead02',  'MGR',    'Y', 'admin', 'admin'),
    ('mgmt01',  'MGMT',   'Y', 'admin', 'admin'),
    ('super01', 'EXT',    'Y', 'admin', 'admin');

-- ---------------------------------------------------------------------------
-- 5) Role ↔ menu
--    ADMIN: CM+GW+ERP full CRUD
--    MGR: GW+ERP full CRUD (no CM_HOME — system admin menus excluded)
-- ---------------------------------------------------------------------------
INSERT INTO tb_cm_role_menu_s (
    role_cd, menu_cd, read_yn, create_yn, update_yn, delete_yn, use_yn, reg_id, upd_id
) VALUES
    ('ADMIN',  'CM_HOME',  'Y', 'Y', 'Y', 'Y', 'Y', 'admin', 'admin'),
    ('ADMIN',  'GW_HOME',  'Y', 'Y', 'Y', 'Y', 'Y', 'admin', 'admin'),
    ('ADMIN',  'ERP_HOME', 'Y', 'Y', 'Y', 'Y', 'Y', 'admin', 'admin'),
    ('MGR',    'GW_HOME',  'Y', 'Y', 'Y', 'Y', 'Y', 'admin', 'admin'),
    ('MGR',    'ERP_HOME', 'Y', 'Y', 'Y', 'Y', 'Y', 'admin', 'admin'),
    ('EXT',    'GW_HOME',  'Y', 'N', 'N', 'N', 'Y', 'admin', 'admin'),
    ('CONTR',  'GW_HOME',  'Y', 'N', 'N', 'N', 'Y', 'admin', 'admin'),
    ('EMP',    'GW_HOME',  'Y', 'N', 'N', 'N', 'Y', 'admin', 'admin'),
    ('LEADER', 'GW_HOME',  'Y', 'Y', 'Y', 'N', 'Y', 'admin', 'admin'),
    ('MGMT',   'GW_HOME',  'Y', 'Y', 'Y', 'N', 'Y', 'admin', 'admin'),
    ('MGMT',   'ERP_HOME', 'Y', 'Y', 'Y', 'N', 'Y', 'admin', 'admin');

-- ---------------------------------------------------------------------------
-- 6) Module grants — module_cd values are SYS_CD codes (same as menu.sys_cd)
--    Common-code group SYS_CD only (not SYS — reserved-word confusion). MODULE_TP / AUTH_MODULE retired.
-- ---------------------------------------------------------------------------
INSERT INTO tb_cm_user_module_s (
    login_id, module_cd, start_date, end_date,
    grant_desc, grant_id, grant_dt,
    use_yn, reg_id, upd_id
) VALUES
    ('admin',   'GW',  CURRENT_DATE, NULL, 'seed', 'admin', CURRENT_TIMESTAMP, 'Y', 'admin', 'admin'),
    ('admin',   'ERP', CURRENT_DATE, NULL, 'seed', 'admin', CURRENT_TIMESTAMP, 'Y', 'admin', 'admin'),
    ('lead02',  'GW',  CURRENT_DATE, NULL, 'seed', 'admin', CURRENT_TIMESTAMP, 'Y', 'admin', 'admin'),
    ('lead02',  'ERP', CURRENT_DATE, NULL, 'seed', 'admin', CURRENT_TIMESTAMP, 'Y', 'admin', 'admin'),
    ('emp01',   'GW',  CURRENT_DATE, NULL, 'seed', 'admin', CURRENT_TIMESTAMP, 'Y', 'admin', 'admin'),
    ('emp02',   'GW',  CURRENT_DATE, NULL, 'seed', 'admin', CURRENT_TIMESTAMP, 'Y', 'admin', 'admin'),
    ('lead01',  'GW',  CURRENT_DATE, NULL, 'seed', 'admin', CURRENT_TIMESTAMP, 'Y', 'admin', 'admin'),
    ('mgmt01',  'GW',  CURRENT_DATE, NULL, 'seed', 'admin', CURRENT_TIMESTAMP, 'Y', 'admin', 'admin'),
    ('mgmt01',  'ERP', CURRENT_DATE, NULL, 'seed', 'admin', CURRENT_TIMESTAMP, 'Y', 'admin', 'admin'),
    ('super01', 'GW',  CURRENT_DATE, NULL, 'seed', 'admin', CURRENT_TIMESTAMP, 'Y', 'admin', 'admin');

-- ---------------------------------------------------------------------------
-- 테스트 시드 사용자 초기 비밀번호 (2026-12-19 통합: 옛 data/V4__common_seed_test_password.sql)
-- ---------------------------------------------------------------------------
-- 위 사용자 시드의 자리표시 값({REPLACE_WITH_ARGON2ID_OR_BCRYPT_HASH})인 행만 바꾼다. 이미 설정·변경된 비밀번호는 건드리지 않는다.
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
