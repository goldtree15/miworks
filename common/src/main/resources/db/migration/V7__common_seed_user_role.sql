-- DRAFT seed: roles, stub menus, users, user-role, role-menu, module auth.
-- Design: Project store docs/common-tables-design.md §9
-- Do not apply to production. Replace password_hash placeholders before any login test.
-- Plaintext passwords MUST NOT appear in this file.

-- ---------------------------------------------------------------------------
-- 1) Roles
-- ---------------------------------------------------------------------------
INSERT INTO tb_cm_role_m (role_cd, role_nm, role_desc, use_yn, reg_id, upd_id)
VALUES
    ('ADMIN',  '시스템어드민', '시스템·권한·공통 관리', 'Y', 'admin', 'admin'),
    ('EMP',    '사원',         '일반 사원(그룹웨어)', 'Y', 'admin', 'admin'),
    ('LEADER', '팀장',         '팀장·관리담당', 'Y', 'admin', 'admin'),
    ('MGMT',   '관리팀',       '관리팀(ERP 검수 등)', 'Y', 'admin', 'admin'),
    ('SUPER',  '전체권한',     '개발·통합 검증용 전체 권한', 'Y', 'admin', 'admin');

-- ---------------------------------------------------------------------------
-- 2) Stub menus (permission wiring only; real tree comes later)
-- ---------------------------------------------------------------------------
INSERT INTO tb_cm_menu_m (menu_cd, menu_nm, upper_menu_cd, sys_cd, menu_path, sort_ord, use_yn, reg_id, upd_id)
VALUES
    ('CM_HOME',  '공통홈',     NULL, 'CM',  '/cm',  10, 'Y', 'admin', 'admin'),
    ('GW_HOME',  '그룹웨어홈', NULL, 'GW',  '/gw',  20, 'Y', 'admin', 'admin'),
    ('ERP_HOME', 'ERP홈',      NULL, 'ERP', '/erp', 30, 'Y', 'admin', 'admin');

-- ---------------------------------------------------------------------------
-- 3) Users (7 accounts). password_hash = placeholder only.
-- ---------------------------------------------------------------------------
INSERT INTO tb_cm_user_m (
    login_id, password_hash, user_nm, dept_cd, email,
    pw_init_yn, login_fail_cnt, lock_yn, use_yn, reg_id, upd_id
) VALUES
    ('admin',  '{REPLACE_WITH_ARGON2ID_OR_BCRYPT_HASH}', '시스템어드민', NULL, NULL, 'Y', 0, 'N', 'Y', 'admin', 'admin'),
    ('emp01',  '{REPLACE_WITH_ARGON2ID_OR_BCRYPT_HASH}', '사원테스트01',   NULL, NULL, 'Y', 0, 'N', 'Y', 'admin', 'admin'),
    ('emp02',  '{REPLACE_WITH_ARGON2ID_OR_BCRYPT_HASH}', '사원테스트02',   NULL, NULL, 'Y', 0, 'N', 'Y', 'admin', 'admin'),
    ('lead01', '{REPLACE_WITH_ARGON2ID_OR_BCRYPT_HASH}', '팀장테스트01',   NULL, NULL, 'Y', 0, 'N', 'Y', 'admin', 'admin'),
    ('lead02', '{REPLACE_WITH_ARGON2ID_OR_BCRYPT_HASH}', '팀장테스트02',   NULL, NULL, 'Y', 0, 'N', 'Y', 'admin', 'admin'),
    ('mgmt01', '{REPLACE_WITH_ARGON2ID_OR_BCRYPT_HASH}', '관리팀테스트',   NULL, NULL, 'Y', 0, 'N', 'Y', 'admin', 'admin'),
    ('super01','{REPLACE_WITH_ARGON2ID_OR_BCRYPT_HASH}', '전체권한',       NULL, NULL, 'Y', 0, 'N', 'Y', 'admin', 'admin');

-- ---------------------------------------------------------------------------
-- 4) User ↔ role
-- ---------------------------------------------------------------------------
INSERT INTO tb_cm_user_role_s (login_id, role_cd, use_yn, reg_id, upd_id)
VALUES
    ('admin',   'ADMIN',  'Y', 'admin', 'admin'),
    ('emp01',   'EMP',    'Y', 'admin', 'admin'),
    ('emp02',   'EMP',    'Y', 'admin', 'admin'),
    ('lead01',  'LEADER', 'Y', 'admin', 'admin'),
    ('lead02',  'LEADER', 'Y', 'admin', 'admin'),
    ('mgmt01',  'MGMT',   'Y', 'admin', 'admin'),
    ('super01', 'SUPER',  'Y', 'admin', 'admin');

-- ---------------------------------------------------------------------------
-- 5) Role ↔ menu (minimal CRUD)
--    EMP: GW read
--    LEADER: GW read/create/update
--    MGMT: GW+ERP read/create/update (no delete on stub)
--    ADMIN: CM+GW full
--    SUPER: all menus full CRUD
-- ---------------------------------------------------------------------------
INSERT INTO tb_cm_role_menu_s (
    role_cd, menu_cd, read_yn, create_yn, update_yn, delete_yn, use_yn, reg_id, upd_id
) VALUES
    ('EMP',    'GW_HOME',  'Y', 'N', 'N', 'N', 'Y', 'admin', 'admin'),
    ('LEADER', 'GW_HOME',  'Y', 'Y', 'Y', 'N', 'Y', 'admin', 'admin'),
    ('MGMT',   'GW_HOME',  'Y', 'Y', 'Y', 'N', 'Y', 'admin', 'admin'),
    ('MGMT',   'ERP_HOME', 'Y', 'Y', 'Y', 'N', 'Y', 'admin', 'admin'),
    ('ADMIN',  'CM_HOME',  'Y', 'Y', 'Y', 'Y', 'Y', 'admin', 'admin'),
    ('ADMIN',  'GW_HOME',  'Y', 'Y', 'Y', 'Y', 'Y', 'admin', 'admin'),
    ('SUPER',  'CM_HOME',  'Y', 'Y', 'Y', 'Y', 'Y', 'admin', 'admin'),
    ('SUPER',  'GW_HOME',  'Y', 'Y', 'Y', 'Y', 'Y', 'admin', 'admin'),
    ('SUPER',  'ERP_HOME', 'Y', 'Y', 'Y', 'Y', 'Y', 'admin', 'admin');

-- ---------------------------------------------------------------------------
-- 6) Module grants (Q-131). Emp/lead/admin → GW; mgmt/super → GW+ERP
-- ---------------------------------------------------------------------------
INSERT INTO tb_cm_user_module_s (
    login_id, module_cd, start_date, end_date,
    grant_reason, grant_id, grant_dt,
    use_yn, reg_id, upd_id
) VALUES
    ('admin',   'GW',  CURRENT_DATE, NULL, 'seed', 'admin', CURRENT_TIMESTAMP, 'Y', 'admin', 'admin'),
    ('emp01',   'GW',  CURRENT_DATE, NULL, 'seed', 'admin', CURRENT_TIMESTAMP, 'Y', 'admin', 'admin'),
    ('emp02',   'GW',  CURRENT_DATE, NULL, 'seed', 'admin', CURRENT_TIMESTAMP, 'Y', 'admin', 'admin'),
    ('lead01',  'GW',  CURRENT_DATE, NULL, 'seed', 'admin', CURRENT_TIMESTAMP, 'Y', 'admin', 'admin'),
    ('lead02',  'GW',  CURRENT_DATE, NULL, 'seed', 'admin', CURRENT_TIMESTAMP, 'Y', 'admin', 'admin'),
    ('mgmt01',  'GW',  CURRENT_DATE, NULL, 'seed', 'admin', CURRENT_TIMESTAMP, 'Y', 'admin', 'admin'),
    ('mgmt01',  'ERP', CURRENT_DATE, NULL, 'seed', 'admin', CURRENT_TIMESTAMP, 'Y', 'admin', 'admin'),
    ('super01', 'GW',  CURRENT_DATE, NULL, 'seed', 'admin', CURRENT_TIMESTAMP, 'Y', 'admin', 'admin'),
    ('super01', 'ERP', CURRENT_DATE, NULL, 'seed', 'admin', CURRENT_TIMESTAMP, 'Y', 'admin', 'admin');
