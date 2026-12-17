-- miworks Flyway baseline
-- ERP/그룹웨어/홈페이지 본 스키마는 이후 버전에서 추가한다.

CREATE TABLE IF NOT EXISTS schema_marker (
    id          SMALLINT PRIMARY KEY DEFAULT 1,
    applied_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    note        TEXT NOT NULL DEFAULT 'miworks baseline'
);

INSERT INTO schema_marker (id, note)
VALUES (1, 'miworks baseline')
ON CONFLICT (id) DO NOTHING;
