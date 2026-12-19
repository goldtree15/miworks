-- 공통 첨부파일 메타 마스터와 홈페이지 문의–파일 연결.
-- 설계: docs/intent/homepage-attachment.md · 규칙: docs/db-naming-rules.md
-- 선행: table/V6 tb_hp_inquiry_m
-- 파일 내용은 DB에 넣지 않고 파일 저장소(로컬 디스크, 운영 Object Storage 예정)에 둔다.
-- 첨부가 있는 업무는 tb_cm_file_m을 함께 쓰고, 업무마다 연결(_s) 테이블을 하나씩 둔다.

CREATE TABLE tb_cm_file_m (
    seq          BIGINT         GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    file_key     VARCHAR(50)    NOT NULL,
    file_nm      VARCHAR(200),
    file_ext     VARCHAR(10)    NOT NULL,
    file_size    BIGINT         NOT NULL,
    file_hash    VARCHAR(255)   NOT NULL,
    file_path    VARCHAR(300)   NOT NULL,
    del_yn       VARCHAR(1)     NOT NULL DEFAULT 'N',
    use_yn       VARCHAR(1)     NOT NULL DEFAULT 'Y',
    reg_id       VARCHAR(20)    NOT NULL,
    reg_dt       TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    upd_id       VARCHAR(20)    NOT NULL,
    upd_dt       TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_cm_file_key UNIQUE (file_key),
    CONSTRAINT ck_cm_file_size CHECK (file_size >= 0),
    CONSTRAINT ck_cm_file_del CHECK (del_yn IN ('Y', 'N')),
    CONSTRAINT ck_cm_file_use CHECK (use_yn IN ('Y', 'N'))
);

COMMENT ON TABLE tb_cm_file_m IS '첨부파일 메타 마스터. 파일 내용은 파일 저장소에 두고 여기에는 메타만 둔다. 업무와는 업무별 연결(_s) 테이블로 잇는다';
COMMENT ON COLUMN tb_cm_file_m.seq IS '일련번호(PK)';
COMMENT ON COLUMN tb_cm_file_m.file_key IS '파일 키(UUID). 저장소 객체 이름에 쓰고 원래 파일명은 쓰지 않는다';
COMMENT ON COLUMN tb_cm_file_m.file_nm IS '원래 파일명(최대 200자, 넘으면 확장자를 살려 앞부분을 자름). 개인정보가 들어 있을 수 있어 파기 대상이고 파기 후 NULL';
COMMENT ON COLUMN tb_cm_file_m.file_ext IS '확장자(소문자, 점 제외). 서버 허용 목록에서 확인한 값';
COMMENT ON COLUMN tb_cm_file_m.file_size IS '파일 크기(바이트)';
COMMENT ON COLUMN tb_cm_file_m.file_hash IS '파일 내용 SHA-256(16진수 64자). 무결성 확인용';
COMMENT ON COLUMN tb_cm_file_m.file_path IS '저장소 안 상대 경로(객체 키). 예 hp/inquiry/2026/12/{file_key}';
COMMENT ON COLUMN tb_cm_file_m.del_yn IS 'YN_CD. 저장소의 실제 파일을 지웠는지 여부(개인정보 파기 등)';
COMMENT ON COLUMN tb_cm_file_m.use_yn IS '사용여부(YN_CD). 사용 중지는 N(논리삭제)';
COMMENT ON COLUMN tb_cm_file_m.reg_id IS '등록자아이디(login_id). 홈페이지 공개 제출은 HP_GUEST';
COMMENT ON COLUMN tb_cm_file_m.reg_dt IS '등록일시(KST). 업로드 일시';
COMMENT ON COLUMN tb_cm_file_m.upd_id IS '수정자아이디(login_id)';
COMMENT ON COLUMN tb_cm_file_m.upd_dt IS '수정일시(KST)';

CREATE TABLE tb_hp_inquiry_file_s (
    seq          BIGINT         GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    inquiry_seq  BIGINT         NOT NULL,
    file_seq     BIGINT         NOT NULL,
    sort_ord     INTEGER        NOT NULL DEFAULT 0,
    use_yn       VARCHAR(1)     NOT NULL DEFAULT 'Y',
    reg_id       VARCHAR(20)    NOT NULL,
    reg_dt       TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    upd_id       VARCHAR(20)    NOT NULL,
    upd_dt       TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_hp_inquiry_file_inquiry FOREIGN KEY (inquiry_seq) REFERENCES tb_hp_inquiry_m (seq),
    CONSTRAINT fk_hp_inquiry_file_file FOREIGN KEY (file_seq) REFERENCES tb_cm_file_m (seq),
    CONSTRAINT uk_hp_inquiry_file UNIQUE (inquiry_seq, file_seq),
    CONSTRAINT ck_hp_inquiry_file_ord CHECK (sort_ord >= 0),
    CONSTRAINT ck_hp_inquiry_file_use CHECK (use_yn IN ('Y', 'N'))
);

CREATE INDEX ix_hp_inquiry_file_file ON tb_hp_inquiry_file_s (file_seq);

COMMENT ON TABLE tb_hp_inquiry_file_s IS '홈페이지 문의–첨부파일 연결. 문의 1건에 파일 여러 개(최대 개수는 앱 설정)';
COMMENT ON COLUMN tb_hp_inquiry_file_s.seq IS '일련번호(PK)';
COMMENT ON COLUMN tb_hp_inquiry_file_s.inquiry_seq IS '문의 일련번호(tb_hp_inquiry_m.seq)';
COMMENT ON COLUMN tb_hp_inquiry_file_s.file_seq IS '파일 일련번호(tb_cm_file_m.seq)';
COMMENT ON COLUMN tb_hp_inquiry_file_s.sort_ord IS '표시 순서(제출 순서, 0부터)';
COMMENT ON COLUMN tb_hp_inquiry_file_s.use_yn IS '사용여부(YN_CD). 사용 중지는 N(논리삭제)';
COMMENT ON COLUMN tb_hp_inquiry_file_s.reg_id IS '등록자아이디(login_id). 홈페이지 공개 제출은 HP_GUEST';
COMMENT ON COLUMN tb_hp_inquiry_file_s.reg_dt IS '등록일시(KST)';
COMMENT ON COLUMN tb_hp_inquiry_file_s.upd_id IS '수정자아이디(login_id)';
COMMENT ON COLUMN tb_hp_inquiry_file_s.upd_dt IS '수정일시(KST)';
