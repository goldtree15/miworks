package kr.co.miws.office.auth;

import java.time.LocalDateTime;
import java.time.ZoneId;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/**
 * 감사 로그 {@code tb_cm_audit_h} 기록(INSERT만). 비밀번호·개인정보 값은 남기지 않는다.
 * 행위 코드(VARCHAR(20))의 공통코드 그룹(AUDIT_TP)은 보류라 상수로 둔다.
 * 발생 일시는 reg_dt 하나(KST)이고, 로그인 전 행위(없는 ID 등)의 reg_id는 {@link #ANONYMOUS}다.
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

    /** 행위자를 알 수 없는 로그인 전 행위의 reg_id. */
    public static final String ANONYMOUS = "ANONYMOUS";
    static final String TARGET_TP_USER = "USER";

    private static final ZoneId KST = ZoneId.of("Asia/Seoul");

    private final JdbcTemplate jdbc;

    public AuditLogger(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    /**
     * @param loginId    행위자. 로그인 실패 시에는 입력된 ID(20자 이내로 자름). 모르면 null
     * @param actionDesc 실패 사유 코드 등(값 아님)
     */
    public void log(String actionCd, String loginId, String resultCd, String actionDesc, ClientInfo client) {
        LocalDateTime now = LocalDateTime.now(KST);
        String actor = ClientInfo.cut(loginId, 20);
        jdbc.update("""
                INSERT INTO tb_cm_audit_h
                    (login_id, action_cd, req_uri, target_tp, target_login_id,
                     action_desc, result_cd, pi_yn, ip_addr, user_agent, reg_id, reg_dt)
                VALUES (?, ?, ?, ?, ?, ?, ?, 'N', ?, ?, ?, ?)
                """,
                actor, actionCd, client.uri(), TARGET_TP_USER, actor,
                ClientInfo.cut(actionDesc, 1000), resultCd, client.ip(), client.userAgent(),
                actor == null ? ANONYMOUS : actor, now);
    }
}
