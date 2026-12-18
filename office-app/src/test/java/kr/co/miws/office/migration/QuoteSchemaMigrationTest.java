package kr.co.miws.office.migration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.List;
import kr.co.miws.office.ApiTestSupport;
import org.junit.jupiter.api.Test;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.transaction.annotation.Transactional;

/**
 * 견적 슬라이스 마이그레이션(table/V10, data/V7)이 실제 Flyway(table → data)로 적용되는지 확인한다.
 * 엔티티·API는 아직 없다(docs/intent/quote-design-contract.md).
 */
@Transactional
class QuoteSchemaMigrationTest extends ApiTestSupport {

    @Test
    void quoteTablesExist() {
        List<String> tables = jdbc.queryForList("""
                SELECT table_name FROM information_schema.tables
                WHERE table_schema = 'public' AND table_name LIKE 'tb_erp_%'
                ORDER BY table_name
                """, String.class);
        assertThat(tables).containsExactlyInAnyOrder(
                "tb_erp_business_m", "tb_erp_customer_m", "tb_erp_project_m", "tb_erp_quote_h",
                "tb_erp_quote_line_d", "tb_erp_quote_m", "tb_erp_quote_margin_h", "tb_erp_quote_merge_s");
    }

    @Test
    void quoteCodeGroupsSeeded() {
        assertThat(codes("QUOTE_STS")).containsExactly("WRITING", "CHG_DONE", "LDR_DONE", "SUPPL_REQ", "INSPECTED");
        assertThat(codes("PROJECT_CLS1_TP")).containsExactly("DOM", "OVS");
        assertThat(codes("PROJECT_CLS2_TP")).containsExactly("VMD", "ARCH", "EXHIB");
        assertThat(codes("LINE_TP")).containsExactly("PURCHASE", "SALES");
        assertThat(codes("QUOTE_TP")).containsExactly("PROJECT", "MERGE");
        assertThat(codes("SUPPL_TP")).containsExactly("SUPPL", "RECLASS");
        assertThat(codes("CUSTOMER_TP")).containsExactly("B", "P");
    }

    @Test
    void projectQuoteAndMergeQuoteCanBeLinked() {
        seedProject();
        insertQuote("Q-P1", "PROJECT", "P-1", null);
        insertQuote("Q-M1", "MERGE", null, "C-1");
        jdbc.update("""
                INSERT INTO tb_erp_quote_line_d (quote_no, line_tp, item_cd, supply_amt, vat_amt, customer_cd, reg_id, upd_id)
                VALUES ('Q-P1', 'PURCHASE', 'ITEM', 1000, 100, 'C-1', 'admin', 'admin')
                """);
        jdbc.update("INSERT INTO tb_erp_quote_h (quote_no, quote_sts, reg_id) VALUES ('Q-P1', 'WRITING', 'admin')");
        jdbc.update("""
                INSERT INTO tb_erp_quote_merge_s (merge_quote_no, origin_quote_no, reg_id, upd_id)
                VALUES ('Q-M1', 'Q-P1', 'admin', 'admin')
                """);
        assertThat(jdbc.queryForObject("SELECT count(*) FROM tb_erp_quote_merge_s", Integer.class)).isEqualTo(1);
    }

    @Test
    void quoteRejectsBothProjectAndCustomer() {
        seedProject();
        assertThatThrownBy(() -> insertQuote("Q-X1", "PROJECT", "P-1", "C-1"))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void quoteRejectsNeitherProjectNorCustomer() {
        assertThatThrownBy(() -> insertQuote("Q-X2", "MERGE", null, null))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void oneActiveQuotePerProject() {
        seedProject();
        insertQuote("Q-P1", "PROJECT", "P-1", null);
        assertThatThrownBy(() -> insertQuote("Q-P2", "PROJECT", "P-1", null))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void newQuoteAllowedAfterOldQuoteStopped() {
        seedProject();
        insertQuote("Q-P1", "PROJECT", "P-1", null);
        jdbc.update("UPDATE tb_erp_quote_m SET use_yn = 'N' WHERE quote_no = 'Q-P1'");
        insertQuote("Q-P2", "PROJECT", "P-1", null);
        assertThat(jdbc.queryForObject(
                "SELECT count(*) FROM tb_erp_quote_m WHERE project_no = 'P-1'", Integer.class)).isEqualTo(2);
    }

    @Test
    void lineVatHasNoDefault() {
        seedProject();
        insertQuote("Q-P1", "PROJECT", "P-1", null);
        assertThatThrownBy(() -> jdbc.update("""
                INSERT INTO tb_erp_quote_line_d (quote_no, line_tp, item_cd, supply_amt, reg_id, upd_id)
                VALUES ('Q-P1', 'PURCHASE', 'ITEM', 1000, 'admin', 'admin')
                """)).isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void marginHistoryKeepsEachChange() {
        seedProject();
        insertQuote("Q-P1", "PROJECT", "P-1", null);
        jdbc.update("UPDATE tb_erp_quote_m SET margin_rt = 15, margin_amt = 150 WHERE quote_no = 'Q-P1'");
        jdbc.update("INSERT INTO tb_erp_quote_margin_h (quote_no, margin_rt, margin_amt, reg_id) VALUES ('Q-P1', 10, 100, 'admin')");
        jdbc.update("INSERT INTO tb_erp_quote_margin_h (quote_no, margin_rt, margin_amt, reg_id) VALUES ('Q-P1', 15, 150, 'admin')");
        assertThat(jdbc.queryForObject(
                "SELECT count(*) FROM tb_erp_quote_margin_h WHERE quote_no = 'Q-P1'", Integer.class)).isEqualTo(2);
    }

    @Test
    void taxClassMustBeFilledInPairs() {
        seedProject();
        insertQuote("Q-P1", "PROJECT", "P-1", null);
        assertThatThrownBy(() -> jdbc.update(
                "UPDATE tb_erp_quote_m SET tax_cls1_tp = 'DOM' WHERE quote_no = 'Q-P1'"))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    private List<String> codes(String groupCd) {
        return jdbc.queryForList(
                "SELECT code_cd FROM tb_cm_code_d WHERE group_cd = ? ORDER BY sort_ord", String.class, groupCd);
    }

    private void seedProject() {
        jdbc.update("""
                INSERT INTO tb_erp_customer_m (customer_cd, customer_nm, customer_tp, reg_id, upd_id)
                VALUES ('C-1', '테스트 거래처', 'B', 'admin', 'admin')
                """);
        jdbc.update("""
                INSERT INTO tb_erp_business_m (business_no, brand_nm, customer_cd, kickoff_date, leader_id, reg_id, upd_id)
                VALUES ('B-1', '테스트 브랜드', 'C-1', DATE '2026-12-01', 'admin', 'admin', 'admin')
                """);
        jdbc.update("""
                INSERT INTO tb_erp_project_m (project_no, business_no, project_nm, project_cls1_tp, project_cls2_tp,
                                              plan_start_date, plan_end_date, charge_id, reg_id, upd_id)
                VALUES ('P-1', 'B-1', '테스트 프로젝트', 'DOM', 'VMD',
                        DATE '2026-12-01', DATE '2026-12-31', 'admin', 'admin', 'admin')
                """);
    }

    private void insertQuote(String quoteNo, String quoteTp, String projectNo, String customerCd) {
        jdbc.update("""
                INSERT INTO tb_erp_quote_m (quote_no, quote_tp, project_no, customer_cd, quote_sts, reg_id, upd_id)
                VALUES (?, ?, ?, ?, 'WRITING', 'admin', 'admin')
                """, quoteNo, quoteTp, projectNo, customerCd);
    }
}
