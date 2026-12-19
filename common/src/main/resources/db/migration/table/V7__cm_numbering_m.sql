-- 공통 채번 테이블. 업무마다 채번 테이블을 만들지 않는다(db-naming-rules.md §12).
-- 발급: 업무 저장과 같은 트랜잭션에서 UPSERT ... RETURNING (행 잠금으로 동시 발급 직렬화, 롤백 시 증가도 롤백).
--   INSERT INTO tb_cm_numbering_m (numbering_tp, sub_tp, base_date, issue_cnt, reg_id, upd_id)
--   VALUES (:tp, :sub, :date, 1, :login_id, :login_id)
--   ON CONFLICT (numbering_tp, sub_tp, base_date) DO UPDATE
--      SET issue_cnt = tb_cm_numbering_m.issue_cnt + 1, upd_id = EXCLUDED.upd_id, upd_dt = CURRENT_TIMESTAMP
--   RETURNING issue_cnt;

CREATE TABLE tb_cm_numbering_m (
    seq            BIGINT        GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    numbering_tp   VARCHAR(20)   NOT NULL,
    sub_tp         VARCHAR(20)   NOT NULL DEFAULT '-',
    base_date      DATE          NOT NULL,
    issue_cnt      INT           NOT NULL DEFAULT 0,
    use_yn         VARCHAR(1)    NOT NULL DEFAULT 'Y',
    reg_id         VARCHAR(20)   NOT NULL,
    reg_dt         TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    upd_id         VARCHAR(20)   NOT NULL,
    upd_dt         TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_cm_numbering UNIQUE (numbering_tp, sub_tp, base_date),
    CONSTRAINT ck_cm_numbering_issue CHECK (issue_cnt >= 0),
    CONSTRAINT ck_cm_numbering_use CHECK (use_yn IN ('Y', 'N'))
);

COMMENT ON TABLE tb_cm_numbering_m IS '공통 채번(업무 번호 발급) 카운터. 문의 접수번호·사번·자산번호·견적번호 등';
COMMENT ON COLUMN tb_cm_numbering_m.numbering_tp IS 'NUMBERING_TP: INQ(문의 접수번호) 등';
COMMENT ON COLUMN tb_cm_numbering_m.sub_tp IS '같은 번호 안의 세부 구분. 없으면 -';
COMMENT ON COLUMN tb_cm_numbering_m.base_date IS '번호가 1부터 다시 시작하는 기간의 시작일(KST)';
COMMENT ON COLUMN tb_cm_numbering_m.issue_cnt IS '이 기간에 마지막으로 발급한 순번';
COMMENT ON COLUMN tb_cm_numbering_m.seq IS '일련번호(PK)';
COMMENT ON COLUMN tb_cm_numbering_m.use_yn IS '사용여부(YN_CD). 사용 중지는 N(논리삭제)';
COMMENT ON COLUMN tb_cm_numbering_m.reg_id IS '등록자아이디(login_id). 이 기간 첫 발급자';
COMMENT ON COLUMN tb_cm_numbering_m.reg_dt IS '등록일시(KST)';
COMMENT ON COLUMN tb_cm_numbering_m.upd_id IS '수정자아이디(login_id). 마지막 발급자';
COMMENT ON COLUMN tb_cm_numbering_m.upd_dt IS '수정일시(KST). 마지막 발급 일시';
