-- baseline 마커 1행 (기존 V1__baseline.sql에서 분리)
INSERT INTO schema_marker (id, note)
VALUES (1, 'miworks baseline')
ON CONFLICT (id) DO NOTHING;
