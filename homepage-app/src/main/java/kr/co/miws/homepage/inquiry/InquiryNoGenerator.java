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
 * <p>tb_hp_inquiry_no_seq(table/V8)에 UPSERT ... RETURNING으로 일자별 번호를 원자적으로 증가시킨다.
 * 호출자의 트랜잭션에 참여하므로 문의 저장이 롤백되면 번호 증가도 롤백된다.
 */
@Component
public class InquiryNoGenerator {

    private static final DateTimeFormatter YMD = DateTimeFormatter.BASIC_ISO_DATE;
    private static final String NEXT_SQL = """
            INSERT INTO tb_hp_inquiry_no_seq (base_dt, last_no) VALUES (?, 1)
            ON CONFLICT (base_dt) DO UPDATE
               SET last_no = tb_hp_inquiry_no_seq.last_no + 1,
                   upd_dt = CURRENT_TIMESTAMP
            RETURNING last_no
            """;

    private final JdbcTemplate jdbcTemplate;

    public InquiryNoGenerator(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public String next(LocalDate seoulDate) {
        Integer no = jdbcTemplate.queryForObject(NEXT_SQL, Integer.class, Date.valueOf(seoulDate));
        return format(seoulDate, no);
    }

    static String format(LocalDate date, int no) {
        return "INQ-" + date.format(YMD) + "-" + String.format("%04d", no);
    }
}
