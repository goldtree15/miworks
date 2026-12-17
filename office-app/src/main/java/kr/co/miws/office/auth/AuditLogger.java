package kr.co.miws.office.auth;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/**
 * 감사 로그 {@code tb_cm_audit_h} 기록(INSERT만). 비밀번호·개인정보 값은 남기지 않는다.
 * 행위 코드는 CHAR(10)이며 공통코드 그룹(AUDIT_TP)은 미확정이라 상수로 둔다.
 */
@Component
public class AuditLogger {

    public static final String LOGIN = "LOGIN";
    public static final String LOGIN_FAIL = "LOGIN_FAIL";
    public static final String LOGOUT = "LOGOUT";
    public static final String ACCT_LOCK = "ACCT_LOCK";
    public static final String PW_CHANGE = "PW_CHANGE";
    public static final String PW_KEEP = "PW_KEEP";

    public static final String SUCCESS = "SUCCESS";
    public static final String FAIL = "FAIL";

    private final JdbcTemplate jdbc;

    public AuditLogger(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    /**
     * @param loginId 행위자. 로그인 실패 시에는 입력된 ID(20자 이내로 자름)
     * @param reason  실패 사유 코드 등(값 아님)
     */
    public void log(String actionCd, String loginId, String resultCd, String reason, ClientInfo client) {
        LocalDateTime now = LocalDateTime.now(ZoneOffset.UTC);
        String actor = ClientInfo.cut(loginId, 20);
        jdbc.update("""
                INSERT INTO tb_cm_audit_h
                    (log_dt, login_id, action_cd, req_uri, target_type_cd, target_login_id,
                     reason, result_cd, pi_yn, ip_addr, user_agent, reg_id, reg_dt)
                VALUES (?, ?, ?, ?, 'USER', ?, ?, ?, 'N', ?, ?, ?, ?)
                """,
                now, actor, actionCd, client.uri(), actor,
                ClientInfo.cut(reason, 200), resultCd, client.ip(), client.userAgent(), actor, now);
    }
}
