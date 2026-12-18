-- ERP 견적 슬라이스 공통코드 시드. 확정된 값만 넣는다(docs/intent/quote-design-contract.md).
-- 테이블: table/V10__erp_quote.sql · 그룹 등록: docs/db-naming-rules.md §8.2
-- 넣지 않은 것(미확정): NUMBERING_TP의 사업·프로젝트·견적 번호(형식 REQ-ERP-017), 단위·부가세 구분·계정과목(REQ-ERP-036),
--                       프로젝트 진행 단계(견적 상태와 분리 여부 Q-32).

INSERT INTO tb_cm_code_m (group_cd, group_nm, use_yn, reg_id, upd_id)
VALUES
    ('CUSTOMER_TP',     '거래처유형',        'Y', 'admin', 'admin'),
    ('PROJECT_CLS1_TP', '프로젝트분류1단계', 'Y', 'admin', 'admin'),
    ('PROJECT_CLS2_TP', '프로젝트분류2단계', 'Y', 'admin', 'admin'),
    ('QUOTE_TP',        '견적유형',          'Y', 'admin', 'admin'),
    ('QUOTE_STS',       '견적상태',          'Y', 'admin', 'admin'),
    ('SUPPL_TP',        '보완요청유형',      'Y', 'admin', 'admin'),
    ('LINE_TP',         '라인구분',          'Y', 'admin', 'admin');

INSERT INTO tb_cm_code_d (group_cd, code_cd, code_nm, code_desc, sort_ord, use_yn, reg_id, upd_id)
VALUES
    ('CUSTOMER_TP',     'B',         '사업자',    '사업자등록번호로 식별', 10, 'Y', 'admin', 'admin'),
    ('CUSTOMER_TP',     'P',         '개인',      '단시간 근무자 정산용(REQ-ERP-002)', 20, 'Y', 'admin', 'admin'),

    ('PROJECT_CLS1_TP', 'DOM',       '국내',      NULL, 10, 'Y', 'admin', 'admin'),
    ('PROJECT_CLS1_TP', 'OVS',       '해외',      NULL, 20, 'Y', 'admin', 'admin'),

    ('PROJECT_CLS2_TP', 'DOM_VMD',   '국내-VMD',  '1단계 DOM. 일반', 10, 'Y', 'admin', 'admin'),
    ('PROJECT_CLS2_TP', 'DOM_ARCH',  '국내-건축', '1단계 DOM. 건축', 20, 'Y', 'admin', 'admin'),
    ('PROJECT_CLS2_TP', 'OVS_VMD',   '해외-VMD',  '1단계 OVS. 일반', 30, 'Y', 'admin', 'admin'),
    ('PROJECT_CLS2_TP', 'OVS_EXHIB', '해외-전시', '1단계 OVS. 일반', 40, 'Y', 'admin', 'admin'),

    ('QUOTE_TP',        'PROJECT',   '프로젝트 견적', '프로젝트 1 : 견적 1', 10, 'Y', 'admin', 'admin'),
    ('QUOTE_TP',        'MERGE',     '통합 견적',     '같은 고객사의 검수완료 견적을 묶은 새 견적', 20, 'Y', 'admin', 'admin'),

    ('QUOTE_STS',       'WRITING',   '작성중',   '담당자가 매입 라인 작성', 10, 'Y', 'admin', 'admin'),
    ('QUOTE_STS',       'CHG_DONE',  '담당완료', '팀장이 라인 추가·수정·삭제, 매출 라인', 20, 'Y', 'admin', 'admin'),
    ('QUOTE_STS',       'LDR_DONE',  '팀장완료', '관리팀 검수 대기', 30, 'Y', 'admin', 'admin'),
    ('QUOTE_STS',       'SUPPL',     '보완요청', '관리팀 요청(사유 필수), 팀장이 마무리', 40, 'Y', 'admin', 'admin'),
    ('QUOTE_STS',       'INSPECTED', '검수완료', '수정 불가', 50, 'Y', 'admin', 'admin'),

    ('SUPPL_TP',        'SUPPL',     '보완',       NULL, 10, 'Y', 'admin', 'admin'),
    ('SUPPL_TP',        'RECLASS',   '분류 재작성', '프로젝트 분류를 팀장이 다시 작성', 20, 'Y', 'admin', 'admin'),

    ('LINE_TP',         'PURCHASE',  '매입', '담당자·팀장 작성', 10, 'Y', 'admin', 'admin'),
    ('LINE_TP',         'SALES',     '매출', '팀장급 이상만 작성', 20, 'Y', 'admin', 'admin');
