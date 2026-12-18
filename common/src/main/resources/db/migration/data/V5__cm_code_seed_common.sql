-- 공통코드 시드: YN_CD(여부) · SYS_CD(시스템) · NUMBERING_TP(채번 유형).
-- 규칙: docs/db-naming-rules.md §2.3·§7·§8·§12, docs/db-naming-guide.md §7.
-- NUMBERING_TP는 지금 실제로 쓰는 INQ만 넣는다. EMP·ASSET·QUOTE 등은 해당 업무 슬라이스에서 새 data 버전으로 추가한다(추정으로 채우지 않음).

INSERT INTO tb_cm_code_m (group_cd, group_nm, use_yn, reg_id, upd_id)
VALUES
    ('YN_CD',        '여부',       'Y', 'admin', 'admin'),
    ('SYS_CD',       '시스템',     'Y', 'admin', 'admin'),
    ('NUMBERING_TP', '채번유형',   'Y', 'admin', 'admin');

INSERT INTO tb_cm_code_d (group_cd, code_cd, code_nm, code_desc, sort_ord, use_yn, reg_id, upd_id)
VALUES
    ('YN_CD',        'Y',   '예',       NULL, 10, 'Y', 'admin', 'admin'),
    ('YN_CD',        'N',   '아니오',   NULL, 20, 'Y', 'admin', 'admin'),
    ('SYS_CD',       'CM',  '공통',     '시스템관리·공통 메뉴', 10, 'Y', 'admin', 'admin'),
    ('SYS_CD',       'GW',  '그룹웨어', NULL, 20, 'Y', 'admin', 'admin'),
    ('SYS_CD',       'ERP', 'ERP',      NULL, 30, 'Y', 'admin', 'admin'),
    ('SYS_CD',       'HP',  '홈페이지', '공개 홈페이지·CMS', 40, 'Y', 'admin', 'admin'),
    ('NUMBERING_TP', 'INQ', '문의 접수번호', '홈페이지 문의. sub_tp -, base_date 접수일', 10, 'Y', 'admin', 'admin');
