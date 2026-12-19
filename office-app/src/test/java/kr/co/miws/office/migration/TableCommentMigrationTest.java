package kr.co.miws.office.migration;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import kr.co.miws.office.ApiTestSupport;
import org.junit.jupiter.api.Test;

/**
 * 모든 테이블과 컬럼에 한글 COMMENT가 있는지 확인한다(테이블 생성 시 COMMENT 필수 규칙, 2026-12-19).
 * Flyway 이력 테이블(flyway_schema_history, flyway_data_history)은 Flyway가 만들므로 뺀다.
 */
class TableCommentMigrationTest extends ApiTestSupport {

    private static final String EXCLUDE = "c.relname NOT IN ('flyway_schema_history', 'flyway_data_history')";

    @Test
    void everyTableHasComment() {
        List<String> missing = jdbc.queryForList("""
                SELECT c.relname FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
                WHERE n.nspname = 'public' AND c.relkind = 'r' AND %s
                  AND coalesce(obj_description(c.oid, 'pg_class'), '') = ''
                ORDER BY 1
                """.formatted(EXCLUDE), String.class);
        assertThat(missing).as("COMMENT 없는 테이블").isEmpty();
    }

    @Test
    void everyColumnHasComment() {
        List<String> missing = jdbc.queryForList("""
                SELECT c.relname || '.' || a.attname FROM pg_class c
                JOIN pg_namespace n ON n.oid = c.relnamespace
                JOIN pg_attribute a ON a.attrelid = c.oid
                WHERE n.nspname = 'public' AND c.relkind = 'r' AND %s
                  AND a.attnum > 0 AND NOT a.attisdropped
                  AND coalesce(col_description(c.oid, a.attnum), '') = ''
                ORDER BY 1
                """.formatted(EXCLUDE), String.class);
        assertThat(missing).as("COMMENT 없는 컬럼").isEmpty();
    }
}
