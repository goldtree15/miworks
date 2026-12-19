package kr.co.miws.common.audit;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.Collection;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/**
 * 감사 로그 {@code tb_cm_audit_h} 기록(INSERT만). 비밀번호·개인정보 값은 남기지 않는다.
 *
 * <ul>
 *   <li>행위 코드는 공통코드 그룹 AUDIT_TP가 보류라 이 클래스의 상수로 둔다.</li>
 *   <li>대상 유형 {@code target_tp}는 테이블 이름에서 {@code tb_}를 뺀 대문자다(예 {@code CM_CODE_D}).
 *       대상 키 {@code target_key}는 그 테이블의 업무 키(복합이면 {@code :}로 연결).</li>
 *   <li>발생 일시는 reg_dt 하나(KST). 로그인 전 행위의 reg_id는 {@link #ANONYMOUS}.</li>
 *   <li>감사 기록은 업무 저장과 같은 트랜잭션에서 남긴다(업무가 롤백되면 감사도 롤백).</li>
 * </ul>
 */
@Component
public class AuditLogger {

    // 인증
    public static final String LOGIN = "LOGIN";
    public static final String LOGIN_FAIL = "LOGIN_FAIL";
    public static final String LOGOUT = "LOGOUT";
    public static final String ACCT_LOCK = "ACCT_LOCK";
    public static final String PW_CHANGE = "PW_CHANGE";
    public static final String PW_KEEP = "PW_KEEP";
    /** 비밀번호 찾기: 임시 비밀번호 문자 발송. */
    public static final String PW_RESET = "PW_RESET";
    /** ID 찾기: 로그인 ID 문자 발송. */
    public static final String ID_FIND = "ID_FIND";
    // 업무 데이터 변경
    public static final String CREATE = "CREATE";
    public static final String UPDATE = "UPDATE";

    public static final String SUCCESS = "SUCCESS";
    public static final String FAIL = "FAIL";

    /** 행위자를 알 수 없는 로그인 전 행위의 reg_id. */
    public static final String ANONYMOUS = "ANONYMOUS";
    /** 사용자 마스터 대상 유형. */
    public static final String TARGET_CM_USER_M = "CM_USER_M";

    private static final ZoneId KST = ZoneId.of("Asia/Seoul");

    private final JdbcTemplate jdbc;
    private final ObjectProvider<AuditContext> context;

    public AuditLogger(JdbcTemplate jdbc, ObjectProvider<AuditContext> context) {
        this.jdbc = jdbc;
        this.context = context;
    }

    /**
     * 인증 행위(로그인·비밀번호 등). 행위자가 아직 세션에 없을 수 있어 직접 받는다. 대상은 그 사용자 자신.
     *
     * @param loginId    행위자. 모르면 null(→ reg_id ANONYMOUS)
     * @param actionDesc 실패 사유 코드 등(값 아님)
     */
    public void logAuth(String actionCd, String loginId, String resultCd, String actionDesc) {
        String actor = cut(loginId, 20);
        insert(actor, actionCd, null, TARGET_CM_USER_M, null, actor, null, actionDesc, resultCd);
    }

    /**
     * 업무 데이터 등록·수정. 행위자와 메뉴 코드는 현재 요청({@link AuditContext})에서 읽는다.
     *
     * @param targetTp    테이블 이름에서 tb_를 뺀 대문자(예 CM_CODE_M)
     * @param targetKey   업무 키(복합이면 ':' 연결)
     * @param changedCols 바뀐 컬럼 이름(값 아님). 등록이면 null
     */
    public void logChange(String actionCd, String targetTp, String targetKey,
                          Collection<String> changedCols) {
        AuditContext ctx = context.getIfAvailable();
        String actor = ctx == null ? null : cut(ctx.loginId(), 20);
        String cols = changedCols == null || changedCols.isEmpty() ? null : cut(String.join(",", changedCols), 500);
        insert(actor, actionCd, ctx == null ? null : ctx.menuCd(), targetTp, cut(targetKey, 50), null, cols, null, SUCCESS);
    }

    private void insert(String actor, String actionCd, String menuCd, String targetTp, String targetKey,
                        String targetLoginId, String changedCols, String actionDesc, String resultCd) {
        AuditContext ctx = context.getIfAvailable();
        jdbc.update("""
                INSERT INTO tb_cm_audit_h
                    (login_id, action_cd, menu_cd, req_uri, target_tp, target_key, target_login_id,
                     changed_cols, action_desc, result_cd, pi_yn, ip_addr, user_agent, reg_id, reg_dt)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'N', ?, ?, ?, ?)
                """,
                actor, actionCd, menuCd, ctx == null ? null : cut(ctx.requestUri(), 300),
                targetTp, targetKey, targetLoginId, changedCols, cut(actionDesc, 1000), resultCd,
                ctx == null ? null : cut(ctx.ip(), 45), ctx == null ? null : cut(ctx.userAgent(), 300),
                actor == null ? ANONYMOUS : actor, LocalDateTime.now(KST));
    }

    public static String cut(String s, int max) {
        if (s == null) {
            return null;
        }
        return s.length() <= max ? s : s.substring(0, max);
    }
}
