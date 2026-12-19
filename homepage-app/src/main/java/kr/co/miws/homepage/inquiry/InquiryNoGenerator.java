package kr.co.miws.homepage.inquiry;

import java.sql.Date;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * 접수번호 채번: INQ-YYYYMMDD-NNNN (제안·미확정).
 *
 * <p>공통 채번 테이블 tb_cm_numbering_m(table/V7)에 UPSERT ... RETURNING으로 일자별 번호를 원자적으로 증가시킨다
 * (numbering_tp=INQ, sub_tp='-', base_date=KST 접수일).
 * 호출자의 트랜잭션에 참여하므로 문의 저장이 롤백되면 번호 증가도 롤백된다.
 */
@Component
public class InquiryNoGenerator {

    static final String NUMBERING_TP = "INQ";
    static final String SUB_TP_NONE = "-";

    private static final DateTimeFormatter YMD = DateTimeFormatter.BASIC_ISO_DATE;
    private static final String NEXT_SQL = """
            INSERT INTO tb_cm_numbering_m (numbering_tp, sub_tp, base_date, issue_cnt, reg_id, upd_id)
            VALUES (?, ?, ?, 1, ?, ?)
            ON CONFLICT (numbering_tp, sub_tp, base_date) DO UPDATE
               SET issue_cnt = tb_cm_numbering_m.issue_cnt + 1,
                   upd_id = EXCLUDED.upd_id,
                   upd_dt = CURRENT_TIMESTAMP
            RETURNING issue_cnt
            """;

    private final JdbcTemplate jdbcTemplate;

    public InquiryNoGenerator(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public String next(LocalDate seoulDate) {
        Integer no = jdbcTemplate.queryForObject(NEXT_SQL, Integer.class,
                NUMBERING_TP, SUB_TP_NONE, Date.valueOf(seoulDate), HpInquiry.GUEST_ID, HpInquiry.GUEST_ID);
        return format(seoulDate, no);
    }

    static String format(LocalDate date, int no) {
        return "INQ-" + date.format(YMD) + "-" + String.format("%04d", no);
    }
}
