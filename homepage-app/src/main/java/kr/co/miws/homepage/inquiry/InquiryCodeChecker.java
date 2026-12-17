package kr.co.miws.homepage.inquiry;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/** 공통코드(tb_cm_code_d) 기준으로 코드 값을 검증한다. use_yn='Y'인 코드만 허용. */
@Component
public class InquiryCodeChecker {

    public static final String LANG_TP = "LANG_TP";
    public static final String INQ_TP = "INQ_TP";

    private static final String SQL = """
            SELECT COUNT(*) FROM tb_cm_code_d
             WHERE TRIM(group_cd) = ? AND TRIM(code_cd) = ? AND use_yn = 'Y'
            """;

    private final JdbcTemplate jdbcTemplate;

    public InquiryCodeChecker(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public boolean isActive(String groupCd, String codeCd) {
        if (codeCd == null || codeCd.length() > 10) {
            return false;
        }
        Integer cnt = jdbcTemplate.queryForObject(SQL, Integer.class, groupCd, codeCd);
        return cnt != null && cnt > 0;
    }
}
