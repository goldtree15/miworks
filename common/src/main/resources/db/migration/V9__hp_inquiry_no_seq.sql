-- 홈페이지 문의 접수번호 일자별 채번 카운터.
-- 접수번호 형식(제안·미확정): INQ-YYYYMMDD-NNNN (Asia/Seoul 기준 일자, 일자별 1부터 증가)
-- 채번: 앱이 같은 트랜잭션에서 아래 UPSERT를 실행한다(동시 제출 시 행 잠금으로 직렬화).
--   INSERT INTO tb_hp_inquiry_no_seq (base_dt, last_no) VALUES (:date, 1)
--   ON CONFLICT (base_dt) DO UPDATE SET last_no = tb_hp_inquiry_no_seq.last_no + 1, upd_dt = CURRENT_TIMESTAMP
--   RETURNING last_no;
-- 문의 저장이 롤백되면 카운터 증가도 함께 롤백된다.

CREATE TABLE tb_hp_inquiry_no_seq (
    base_dt     DATE        NOT NULL PRIMARY KEY,
    last_no     INT         NOT NULL,
    reg_dt      TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    upd_dt      TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT ck_hp_inquiry_no_seq_last CHECK (last_no > 0)
);

COMMENT ON TABLE tb_hp_inquiry_no_seq IS '홈페이지 문의 접수번호 일자별 채번 카운터';
COMMENT ON COLUMN tb_hp_inquiry_no_seq.base_dt IS '채번 기준 일자(Asia/Seoul)';
COMMENT ON COLUMN tb_hp_inquiry_no_seq.last_no IS '해당 일자의 마지막 발급 번호';

COMMENT ON COLUMN tb_hp_inquiry_m.inquiry_no IS '접수번호. INQ-YYYYMMDD-NNNN(제안·미확정), tb_hp_inquiry_no_seq로 채번';
