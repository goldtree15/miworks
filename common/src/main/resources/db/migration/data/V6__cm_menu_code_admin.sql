-- 공통코드 관리 메뉴와 권한.
-- 업무 API 권한은 메뉴 CRUD 권한표(tb_cm_role_menu_s) + 모듈 권한(tb_cm_user_module_s)으로 서버가 검사한다(docs/backend-guide.md).
-- 메뉴의 sys_cd(CM)에 대한 모듈 권한이 있어야 메뉴가 열리므로, 시스템어드민 시드 계정(admin)에 CM 모듈을 부여한다.

INSERT INTO tb_cm_menu_m (menu_cd, menu_nm, upper_menu_cd, sys_cd, menu_uri, sort_ord, use_yn, reg_id, upd_id)
VALUES ('CM_CODE', '공통코드관리', 'CM_HOME', 'CM', '/cm/codes', 10, 'Y', 'admin', 'admin');

INSERT INTO tb_cm_role_menu_s (role_cd, menu_cd, read_yn, create_yn, update_yn, delete_yn, use_yn, reg_id, upd_id)
VALUES ('ADMIN', 'CM_CODE', 'Y', 'Y', 'Y', 'N', 'Y', 'admin', 'admin');

INSERT INTO tb_cm_user_module_s (login_id, module_cd, start_date, end_date, grant_desc, grant_id, grant_dt, use_yn, reg_id, upd_id)
SELECT 'admin', 'CM', CURRENT_DATE, NULL, 'seed: 시스템관리 메뉴', 'admin', CURRENT_TIMESTAMP, 'Y', 'admin', 'admin'
WHERE EXISTS (SELECT 1 FROM tb_cm_user_m WHERE login_id = 'admin');
