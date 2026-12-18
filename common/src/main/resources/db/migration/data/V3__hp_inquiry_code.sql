-- 홈페이지 문의용 공통코드 시드: LANG_TP / INQ_STS / INQ_TP.
-- 테이블: table/V3(tb_cm_code_m, tb_cm_code_d). (기존 V8__hp_inquiry_m.sql에서 분리)


-- ---------------------------------------------------------------------------
-- 2) Seed: LANG_TP (KO/EN) — glossary 상세 미확정 → 홈페이지용 제안
-- ---------------------------------------------------------------------------
INSERT INTO tb_cm_code_m (group_cd, group_nm, use_yn, reg_id, upd_id)
SELECT 'LANG_TP', '언어', 'Y', 'admin', 'admin'
WHERE NOT EXISTS (
    SELECT 1 FROM tb_cm_code_m WHERE group_cd = 'LANG_TP'
);

INSERT INTO tb_cm_code_d (group_cd, code_cd, code_nm, code_desc, sort_ord, use_yn, reg_id, upd_id)
SELECT v.group_cd, v.code_cd, v.code_nm, v.code_desc, v.sort_ord, 'Y', 'admin', 'admin'
FROM (
    VALUES
        ('LANG_TP', 'KO', '한국어', '홈페이지·시스템 기본', 10),
        ('LANG_TP', 'EN', 'English', '해외 영업용 영문', 20)
) AS v(group_cd, code_cd, code_nm, code_desc, sort_ord)
WHERE NOT EXISTS (
    SELECT 1 FROM tb_cm_code_d d
    WHERE d.group_cd = v.group_cd AND d.code_cd = v.code_cd
);

-- ---------------------------------------------------------------------------
-- 3) Seed: INQ_STS — 요청·접수·회신·보류
-- ---------------------------------------------------------------------------
INSERT INTO tb_cm_code_m (group_cd, group_nm, use_yn, reg_id, upd_id)
SELECT 'INQ_STS', '문의처리상태', 'Y', 'admin', 'admin'
WHERE NOT EXISTS (
    SELECT 1 FROM tb_cm_code_m WHERE group_cd = 'INQ_STS'
);

INSERT INTO tb_cm_code_d (group_cd, code_cd, code_nm, code_desc, sort_ord, use_yn, reg_id, upd_id)
SELECT v.group_cd, v.code_cd, v.code_nm, v.code_desc, v.sort_ord, 'Y', 'admin', 'admin'
FROM (
    VALUES
        ('INQ_STS', 'REQ',   '요청', '홈페이지 폼 제출', 10),
        ('INQ_STS', 'RECV',  '접수', '담당자 접수·확인', 20),
        ('INQ_STS', 'REPLY', '회신', '답장 완료(처리완료). expire_date 기산', 30),
        ('INQ_STS', 'HOLD',  '보류', '처리 보류', 40)
) AS v(group_cd, code_cd, code_nm, code_desc, sort_ord)
WHERE NOT EXISTS (
    SELECT 1 FROM tb_cm_code_d d
    WHERE d.group_cd = v.group_cd AND d.code_cd = v.code_cd
);

-- ---------------------------------------------------------------------------
-- 4) Seed: INQ_TP — contact 폼 문의 유형
-- ---------------------------------------------------------------------------
INSERT INTO tb_cm_code_m (group_cd, group_nm, use_yn, reg_id, upd_id)
SELECT 'INQ_TP', '문의유형', 'Y', 'admin', 'admin'
WHERE NOT EXISTS (
    SELECT 1 FROM tb_cm_code_m WHERE group_cd = 'INQ_TP'
);

INSERT INTO tb_cm_code_d (group_cd, code_cd, code_nm, code_desc, sort_ord, use_yn, reg_id, upd_id)
SELECT v.group_cd, v.code_cd, v.code_nm, v.code_desc, v.sort_ord, 'Y', 'admin', 'admin'
FROM (
    VALUES
        ('INQ_TP', 'VMD',     'VMD',       'EN: VMD', 10),
        ('INQ_TP', 'POPUP',   '팝업스토어', 'EN: Pop-up store', 20),
        ('INQ_TP', 'EXHIB',   '전시',       'EN: Exhibition', 30),
        ('INQ_TP', 'GRAPHIC', '그래픽',     'EN: Graphic', 40),
        ('INQ_TP', 'VIDEO',   '영상',       'EN: Video', 50),
        ('INQ_TP', 'ETC',     '기타',       'EN: Other', 60)
) AS v(group_cd, code_cd, code_nm, code_desc, sort_ord)
WHERE NOT EXISTS (
    SELECT 1 FROM tb_cm_code_d d
    WHERE d.group_cd = v.group_cd AND d.code_cd = v.code_cd
);
