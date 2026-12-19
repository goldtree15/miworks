-- 기존 테이블에서 빠진 컬럼 한글 COMMENT를 채운다(테이블·모든 컬럼 COMMENT 필수 규칙, 2026-12-19).
-- 적용된 table/V2~V10은 고치지 않고(체크섬) 이 버전에서 COMMENT ON만 한다. 구조 변경 없음.
-- 기본 컬럼(seq·use_yn·reg_*·upd_*)은 db-naming-rules.md §3 한글명을 그대로 쓴다.
-- 이력(_h) 테이블의 reg_id·reg_dt는 행위자·발생 일시라 따로 적는다.

-- ---------------------------------------------------------------------------
-- tb_cm_user_m (table/V2)
-- ---------------------------------------------------------------------------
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

-- ---------------------------------------------------------------------------
-- tb_cm_code_m · tb_cm_code_d (table/V3)
-- ---------------------------------------------------------------------------
COMMENT ON COLUMN tb_cm_code_m.seq IS '일련번호(PK)';
COMMENT ON COLUMN tb_cm_code_m.group_cd IS '공통코드 그룹(CD20, UNIQUE). 예 ROLE_TP';
COMMENT ON COLUMN tb_cm_code_m.group_nm IS '공통코드 그룹명';
COMMENT ON COLUMN tb_cm_code_m.use_yn IS '사용여부(YN_CD). 사용 중지는 N(논리삭제)';
COMMENT ON COLUMN tb_cm_code_m.reg_id IS '등록자아이디(login_id)';
COMMENT ON COLUMN tb_cm_code_m.reg_dt IS '등록일시(KST)';
COMMENT ON COLUMN tb_cm_code_m.upd_id IS '수정자아이디(login_id)';
COMMENT ON COLUMN tb_cm_code_m.upd_dt IS '수정일시(KST)';

COMMENT ON COLUMN tb_cm_code_d.seq IS '일련번호(PK)';
COMMENT ON COLUMN tb_cm_code_d.group_cd IS '공통코드 그룹(tb_cm_code_m.group_cd)';
COMMENT ON COLUMN tb_cm_code_d.code_cd IS '공통코드(그룹 안 코드 값, CD20). 그룹과 함께 UNIQUE';
COMMENT ON COLUMN tb_cm_code_d.code_nm IS '코드명(화면 표시 이름)';
COMMENT ON COLUMN tb_cm_code_d.sort_ord IS '정렬 순서(작은 값이 먼저)';
COMMENT ON COLUMN tb_cm_code_d.use_yn IS '사용여부(YN_CD). 사용 중지는 N(논리삭제)';
COMMENT ON COLUMN tb_cm_code_d.reg_id IS '등록자아이디(login_id)';
COMMENT ON COLUMN tb_cm_code_d.reg_dt IS '등록일시(KST)';
COMMENT ON COLUMN tb_cm_code_d.upd_id IS '수정자아이디(login_id)';
COMMENT ON COLUMN tb_cm_code_d.upd_dt IS '수정일시(KST)';

-- ---------------------------------------------------------------------------
-- tb_cm_menu_m (table/V4)
-- ---------------------------------------------------------------------------
COMMENT ON COLUMN tb_cm_menu_m.seq IS '일련번호(PK)';
COMMENT ON COLUMN tb_cm_menu_m.menu_cd IS '메뉴 코드(CD20, UNIQUE). 화면·기능 단위';
COMMENT ON COLUMN tb_cm_menu_m.menu_nm IS '메뉴명';
COMMENT ON COLUMN tb_cm_menu_m.upper_menu_cd IS '상위 메뉴 코드(tb_cm_menu_m.menu_cd). 최상위면 NULL';
COMMENT ON COLUMN tb_cm_menu_m.sys_cd IS '시스템 구분(SYS_CD: CM/GW/ERP/HP). 메뉴가 속한 시스템';
COMMENT ON COLUMN tb_cm_menu_m.sort_ord IS '정렬 순서(같은 상위 메뉴 안, 작은 값이 먼저)';
COMMENT ON COLUMN tb_cm_menu_m.use_yn IS '사용여부(YN_CD). 사용 중지는 N(논리삭제)';
COMMENT ON COLUMN tb_cm_menu_m.reg_id IS '등록자아이디(login_id)';
COMMENT ON COLUMN tb_cm_menu_m.reg_dt IS '등록일시(KST)';
COMMENT ON COLUMN tb_cm_menu_m.upd_id IS '수정자아이디(login_id)';
COMMENT ON COLUMN tb_cm_menu_m.upd_dt IS '수정일시(KST)';

-- ---------------------------------------------------------------------------
-- tb_cm_role_m · tb_cm_role_menu_s · tb_cm_user_role_s · tb_cm_user_module_s (table/V5)
-- ---------------------------------------------------------------------------
COMMENT ON COLUMN tb_cm_role_m.seq IS '일련번호(PK)';
COMMENT ON COLUMN tb_cm_role_m.role_cd IS '역할 코드(ROLE_TP와 같은 값, UNIQUE)';
COMMENT ON COLUMN tb_cm_role_m.role_nm IS '역할명';
COMMENT ON COLUMN tb_cm_role_m.role_desc IS '역할 설명';
COMMENT ON COLUMN tb_cm_role_m.use_yn IS '사용여부(YN_CD). 사용 중지는 N(논리삭제)';
COMMENT ON COLUMN tb_cm_role_m.reg_id IS '등록자아이디(login_id)';
COMMENT ON COLUMN tb_cm_role_m.reg_dt IS '등록일시(KST)';
COMMENT ON COLUMN tb_cm_role_m.upd_id IS '수정자아이디(login_id)';
COMMENT ON COLUMN tb_cm_role_m.upd_dt IS '수정일시(KST)';

COMMENT ON COLUMN tb_cm_role_menu_s.seq IS '일련번호(PK)';
COMMENT ON COLUMN tb_cm_role_menu_s.role_cd IS '역할 코드(tb_cm_role_m.role_cd)';
COMMENT ON COLUMN tb_cm_role_menu_s.menu_cd IS '메뉴 코드(tb_cm_menu_m.menu_cd)';
COMMENT ON COLUMN tb_cm_role_menu_s.read_yn IS '조회 권한 여부(YN_CD)';
COMMENT ON COLUMN tb_cm_role_menu_s.create_yn IS '등록 권한 여부(YN_CD)';
COMMENT ON COLUMN tb_cm_role_menu_s.update_yn IS '수정 권한 여부(YN_CD)';
COMMENT ON COLUMN tb_cm_role_menu_s.delete_yn IS '삭제 권한 여부(YN_CD)';
COMMENT ON COLUMN tb_cm_role_menu_s.use_yn IS '사용여부(YN_CD). 사용 중지는 N(논리삭제)';
COMMENT ON COLUMN tb_cm_role_menu_s.reg_id IS '등록자아이디(login_id)';
COMMENT ON COLUMN tb_cm_role_menu_s.reg_dt IS '등록일시(KST)';
COMMENT ON COLUMN tb_cm_role_menu_s.upd_id IS '수정자아이디(login_id)';
COMMENT ON COLUMN tb_cm_role_menu_s.upd_dt IS '수정일시(KST)';

COMMENT ON COLUMN tb_cm_user_role_s.seq IS '일련번호(PK)';
COMMENT ON COLUMN tb_cm_user_role_s.login_id IS '사용자 로그인 아이디(tb_cm_user_m.login_id)';
COMMENT ON COLUMN tb_cm_user_role_s.role_cd IS '역할 코드(tb_cm_role_m.role_cd)';
COMMENT ON COLUMN tb_cm_user_role_s.use_yn IS '사용여부(YN_CD). 사용 중지는 N(논리삭제)';
COMMENT ON COLUMN tb_cm_user_role_s.reg_id IS '등록자아이디(login_id)';
COMMENT ON COLUMN tb_cm_user_role_s.reg_dt IS '등록일시(KST)';
COMMENT ON COLUMN tb_cm_user_role_s.upd_id IS '수정자아이디(login_id)';
COMMENT ON COLUMN tb_cm_user_role_s.upd_dt IS '수정일시(KST)';

COMMENT ON COLUMN tb_cm_user_module_s.seq IS '일련번호(PK)';
COMMENT ON COLUMN tb_cm_user_module_s.login_id IS '권한을 받는 사용자 로그인 아이디(tb_cm_user_m.login_id)';
COMMENT ON COLUMN tb_cm_user_module_s.start_date IS '사용 시작일(KST)';
COMMENT ON COLUMN tb_cm_user_module_s.end_date IS '사용 종료일(KST). NULL이면 기한 없음. 시작일 이후여야 함';
COMMENT ON COLUMN tb_cm_user_module_s.grant_id IS '부여한 사람 login_id';
COMMENT ON COLUMN tb_cm_user_module_s.grant_dt IS '부여 일시(KST)';
COMMENT ON COLUMN tb_cm_user_module_s.revoke_id IS '회수한 사람 login_id. 회수 전 NULL';
COMMENT ON COLUMN tb_cm_user_module_s.revoke_dt IS '회수 일시(KST). NULL이면 사용 중인 할당(사용자+모듈당 1건)';
COMMENT ON COLUMN tb_cm_user_module_s.use_yn IS '사용여부(YN_CD). 사용 중지는 N(논리삭제)';
COMMENT ON COLUMN tb_cm_user_module_s.reg_id IS '등록자아이디(login_id)';
COMMENT ON COLUMN tb_cm_user_module_s.reg_dt IS '등록일시(KST)';
COMMENT ON COLUMN tb_cm_user_module_s.upd_id IS '수정자아이디(login_id)';
COMMENT ON COLUMN tb_cm_user_module_s.upd_dt IS '수정일시(KST)';

-- ---------------------------------------------------------------------------
-- tb_cm_audit_h (table/V6) — 이력 테이블(추가만)
-- ---------------------------------------------------------------------------
COMMENT ON COLUMN tb_cm_audit_h.seq IS '일련번호(PK)';
COMMENT ON COLUMN tb_cm_audit_h.login_id IS '행위 주체 로그인 아이디. 없는 ID 로그인 실패 등은 입력값을 남기지 않고 NULL(D-AUTH-11)';
COMMENT ON COLUMN tb_cm_audit_h.menu_cd IS '행위가 일어난 메뉴 코드. 메뉴와 무관하면 NULL';
COMMENT ON COLUMN tb_cm_audit_h.req_uri IS '요청 경로(URI 도메인). 쿼리 문자열은 넣지 않음';
COMMENT ON COLUMN tb_cm_audit_h.target_login_id IS '대상 사용자 login_id(사용자를 대상으로 한 행위일 때)';
COMMENT ON COLUMN tb_cm_audit_h.row_cnt IS '처리 건수(조회·다운로드 등)';
COMMENT ON COLUMN tb_cm_audit_h.result_cd IS '결과 코드: SUCCESS 성공, FAIL 실패, DENIED 거부. 한 번 정해지는 결과라 _sts가 아님';
COMMENT ON COLUMN tb_cm_audit_h.ip_addr IS '클라이언트 IP(IPv6 포함 45자). 지금은 remoteAddr만(D-AUTH-14)';
COMMENT ON COLUMN tb_cm_audit_h.user_agent IS '요청 User-Agent(300자 넘으면 자름)';

-- ---------------------------------------------------------------------------
-- tb_hp_inquiry_m (table/V7)
-- ---------------------------------------------------------------------------
COMMENT ON COLUMN tb_hp_inquiry_m.seq IS '일련번호(PK)';
COMMENT ON COLUMN tb_hp_inquiry_m.company_nm IS '문의자 회사명(선택). 개인정보 파기 대상';
COMMENT ON COLUMN tb_hp_inquiry_m.contact_nm IS '문의자 이름. 개인정보 파기 대상';
COMMENT ON COLUMN tb_hp_inquiry_m.contact_tel IS '문의자 연락처(TEL, 숫자만). 개인정보 파기 대상';
COMMENT ON COLUMN tb_hp_inquiry_m.email IS '문의자 이메일(EMAIL 도메인). 개인정보 파기 대상';
COMMENT ON COLUMN tb_hp_inquiry_m.region_nm IS '지역(선택)';
COMMENT ON COLUMN tb_hp_inquiry_m.budget_desc IS '예산(선택, 자유 입력)';
COMMENT ON COLUMN tb_hp_inquiry_m.hope_desc IS '희망 일정(선택, 자유 입력)';
COMMENT ON COLUMN tb_hp_inquiry_m.use_yn IS '사용여부(YN_CD). 사용 중지는 N(논리삭제)';
COMMENT ON COLUMN tb_hp_inquiry_m.reg_dt IS '등록일시(KST). 문의 제출 일시';
COMMENT ON COLUMN tb_hp_inquiry_m.upd_id IS '수정자아이디(login_id). 공개 제출 행은 reg_id와 같음';
COMMENT ON COLUMN tb_hp_inquiry_m.upd_dt IS '수정일시(KST)';

-- ---------------------------------------------------------------------------
-- tb_cm_numbering_m (table/V8)
-- ---------------------------------------------------------------------------
COMMENT ON COLUMN tb_cm_numbering_m.seq IS '일련번호(PK)';
COMMENT ON COLUMN tb_cm_numbering_m.use_yn IS '사용여부(YN_CD). 사용 중지는 N(논리삭제)';
COMMENT ON COLUMN tb_cm_numbering_m.reg_id IS '등록자아이디(login_id). 이 기간 첫 발급자';
COMMENT ON COLUMN tb_cm_numbering_m.reg_dt IS '등록일시(KST)';
COMMENT ON COLUMN tb_cm_numbering_m.upd_id IS '수정자아이디(login_id). 마지막 발급자';
COMMENT ON COLUMN tb_cm_numbering_m.upd_dt IS '수정일시(KST). 마지막 발급 일시';

-- ---------------------------------------------------------------------------
-- ERP 견적 슬라이스 (table/V10)
-- ---------------------------------------------------------------------------
COMMENT ON COLUMN tb_erp_customer_m.seq IS '일련번호(PK)';
COMMENT ON COLUMN tb_erp_customer_m.customer_nm IS '거래처명(상호 또는 개인 이름)';
COMMENT ON COLUMN tb_erp_customer_m.ceo_nm IS '대표자 이름(세금계산서용). 사업자(B)만';
COMMENT ON COLUMN tb_erp_customer_m.use_yn IS '사용여부(YN_CD). 쓴 거래처는 삭제하지 않고 N';
COMMENT ON COLUMN tb_erp_customer_m.reg_id IS '등록자아이디(login_id)';
COMMENT ON COLUMN tb_erp_customer_m.reg_dt IS '등록일시(KST)';
COMMENT ON COLUMN tb_erp_customer_m.upd_id IS '수정자아이디(login_id)';
COMMENT ON COLUMN tb_erp_customer_m.upd_dt IS '수정일시(KST)';

COMMENT ON COLUMN tb_erp_business_m.seq IS '일련번호(PK)';
COMMENT ON COLUMN tb_erp_business_m.use_yn IS '사용여부(YN_CD). 사용 중지는 N(논리삭제)';
COMMENT ON COLUMN tb_erp_business_m.reg_id IS '등록자아이디(login_id). 사업 팀장(leader_id)과 같음';
COMMENT ON COLUMN tb_erp_business_m.reg_dt IS '등록일시(KST)';
COMMENT ON COLUMN tb_erp_business_m.upd_id IS '수정자아이디(login_id)';
COMMENT ON COLUMN tb_erp_business_m.upd_dt IS '수정일시(KST)';

COMMENT ON COLUMN tb_erp_project_m.seq IS '일련번호(PK)';
COMMENT ON COLUMN tb_erp_project_m.business_no IS '수주사업 번호(tb_erp_business_m.business_no)';
COMMENT ON COLUMN tb_erp_project_m.project_nm IS '프로젝트명';
COMMENT ON COLUMN tb_erp_project_m.plan_start_date IS '시작 예정일(KST)';
COMMENT ON COLUMN tb_erp_project_m.use_yn IS '사용여부(YN_CD). 사용 중지는 N(논리삭제)';
COMMENT ON COLUMN tb_erp_project_m.reg_id IS '등록자아이디(login_id). 사업 팀장';
COMMENT ON COLUMN tb_erp_project_m.reg_dt IS '등록일시(KST)';
COMMENT ON COLUMN tb_erp_project_m.upd_id IS '수정자아이디(login_id)';
COMMENT ON COLUMN tb_erp_project_m.upd_dt IS '수정일시(KST)';

COMMENT ON COLUMN tb_erp_quote_m.seq IS '일련번호(PK)';
COMMENT ON COLUMN tb_erp_quote_m.use_yn IS '사용여부(YN_CD). 사용 중지는 N(논리삭제)';
COMMENT ON COLUMN tb_erp_quote_m.reg_id IS '등록자아이디(login_id)';
COMMENT ON COLUMN tb_erp_quote_m.reg_dt IS '등록일시(KST)';
COMMENT ON COLUMN tb_erp_quote_m.upd_id IS '수정자아이디(login_id)';
COMMENT ON COLUMN tb_erp_quote_m.upd_dt IS '수정일시(KST)';

COMMENT ON COLUMN tb_erp_quote_line_d.seq IS '일련번호(PK)';
COMMENT ON COLUMN tb_erp_quote_line_d.quote_no IS '견적번호(tb_erp_quote_m.quote_no)';
COMMENT ON COLUMN tb_erp_quote_line_d.sort_ord IS '견적 안 라인 표시 순서(작은 값이 먼저)';
COMMENT ON COLUMN tb_erp_quote_line_d.use_yn IS '사용여부(YN_CD). 라인 삭제는 N';
COMMENT ON COLUMN tb_erp_quote_line_d.reg_id IS '등록자아이디(login_id)';
COMMENT ON COLUMN tb_erp_quote_line_d.reg_dt IS '등록일시(KST)';
COMMENT ON COLUMN tb_erp_quote_line_d.upd_id IS '수정자아이디(login_id)';
COMMENT ON COLUMN tb_erp_quote_line_d.upd_dt IS '수정일시(KST)';

COMMENT ON COLUMN tb_erp_quote_h.seq IS '일련번호(PK)';
COMMENT ON COLUMN tb_erp_quote_h.quote_no IS '견적번호(tb_erp_quote_m.quote_no)';
COMMENT ON COLUMN tb_erp_quote_h.reg_id IS '상태를 바꾼 사람 login_id';
COMMENT ON COLUMN tb_erp_quote_h.reg_dt IS '상태 변경 일시(KST)';

COMMENT ON COLUMN tb_erp_quote_margin_h.seq IS '일련번호(PK)';
COMMENT ON COLUMN tb_erp_quote_margin_h.quote_no IS '견적번호(tb_erp_quote_m.quote_no)';
COMMENT ON COLUMN tb_erp_quote_margin_h.reg_id IS '마진을 바꾼 사람 login_id';
COMMENT ON COLUMN tb_erp_quote_margin_h.reg_dt IS '마진 변경 일시(KST)';

COMMENT ON COLUMN tb_erp_quote_merge_s.seq IS '일련번호(PK)';
COMMENT ON COLUMN tb_erp_quote_merge_s.use_yn IS '사용여부(YN_CD). 연결 해제는 N';
COMMENT ON COLUMN tb_erp_quote_merge_s.reg_id IS '등록자아이디(login_id)';
COMMENT ON COLUMN tb_erp_quote_merge_s.reg_dt IS '등록일시(KST)';
COMMENT ON COLUMN tb_erp_quote_merge_s.upd_id IS '수정자아이디(login_id)';
COMMENT ON COLUMN tb_erp_quote_merge_s.upd_dt IS '수정일시(KST)';
