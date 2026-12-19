package kr.co.miws.office.auth;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;
import kr.co.miws.common.api.ApiException;
import kr.co.miws.common.api.ErrorCode;
import kr.co.miws.common.audit.AuditLogger;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * ID/PW 로그인, 비밀번호 변경·유지 규칙. 권한 판단은 서버에서 한다.
 *
 * <p>잠금 규칙(Q-115): 연속 실패 5회면 잠근다. 잠긴 계정은 비밀번호를 확인하지 않고 423을 돌려준다.
 * 본인 해제는 비밀번호 찾기로 받은 임시 비밀번호 로그인({@link AccountFindService})으로 한다. 관리자 해제는 사원관리 슬라이스 범위다.
 */
@Service
public class AuthService {

    /** 시간 기준 KST(db-naming-rules §2.7). */
    static final ZoneId KST = ZoneId.of("Asia/Seoul");
    static final String BAD_CREDENTIALS_MESSAGE = "아이디 또는 비밀번호가 올바르지 않습니다.";

    private final CmUserRepository users;
    private final PasswordEncoder encoder;
    private final AuditLogger audit;
    private final JdbcTemplate jdbc;
    private final AuthProperties props;
    /** 없는 ID일 때도 해시 비교 시간을 들여 ID 존재 여부가 응답 시간으로 드러나지 않게 한다. */
    private final String dummyHash;

    public AuthService(CmUserRepository users, PasswordEncoder encoder, AuditLogger audit,
                       JdbcTemplate jdbc, AuthProperties props) {
        this.users = users;
        this.encoder = encoder;
        this.audit = audit;
        this.jdbc = jdbc;
        this.props = props;
        this.dummyHash = encoder.encode("dummy-password-for-timing!1");
    }

    @Transactional(noRollbackFor = ApiException.class)
    public LoginUser login(String loginId, String password) {
        if (isBlank(loginId) || isBlank(password)) {
            throw new ApiException(ErrorCode.VALIDATION_FAILED, "사용자 ID와 비밀번호를 입력해 주세요.");
        }
        String id = loginId.trim();
        LocalDateTime now = now();

        CmUser user = users.findByLoginIdForUpdate(id).orElse(null);
        if (user == null) {
            encoder.matches(password, dummyHash);
            // 입력한 ID는 남기지 않는다(ID 칸에 비밀번호를 잘못 넣는 경우가 있다).
            audit.logAuth(AuditLogger.LOGIN_FAIL, null, AuditLogger.FAIL, "UNKNOWN_ID");
            throw badCredentials(null);
        }
        String tempHash = user.validTempPasswordHash(now);
        if (user.isLocked()) {
            // 잠긴 계정은 기존 비밀번호를 확인하지 않는다. 비밀번호 찾기로 받은 임시 비밀번호만 잠금을 푼다(REQ-CM-006).
            if (user.isActive() && tempHash != null && safeMatches(password, tempHash)) {
                return tempPasswordLogin(user, now);
            }
            audit.logAuth(AuditLogger.LOGIN_FAIL, id, AuditLogger.FAIL, "LOCKED");
            throw locked();
        }
        boolean matches = safeMatches(password, user.getPasswordHash());
        boolean tempMatches = !matches && tempHash != null && safeMatches(password, tempHash);
        if (!user.isActive()) {
            // 퇴사·사용중지 계정: 비밀번호가 맞을 때만 사용중지 사실을 알린다. 실패 횟수는 올리지 않는다.
            audit.logAuth(AuditLogger.LOGIN_FAIL, id, AuditLogger.FAIL, "DISABLED");
            if (matches || tempMatches) {
                throw new ApiException(ErrorCode.ACCOUNT_DISABLED);
            }
            throw badCredentials(null);
        }
        if (tempMatches) {
            return tempPasswordLogin(user, now);
        }
        if (!matches) {
            boolean nowLocked = user.recordLoginFailure(props.maxLoginFailures(), now);
            audit.logAuth(AuditLogger.LOGIN_FAIL, id, AuditLogger.FAIL, "BAD_PASSWORD");
            if (nowLocked) {
                audit.logAuth(AuditLogger.ACCT_LOCK, id, AuditLogger.SUCCESS,
                        "LOGIN_FAIL_" + user.getLoginFailCnt());
                throw locked();
            }
            throw badCredentials(props.maxLoginFailures() - user.getLoginFailCnt());
        }

        user.recordLoginSuccess(now);
        audit.logAuth(AuditLogger.LOGIN, id, AuditLogger.SUCCESS, null);
        return toLoginUser(user, now);
    }

    /** 임시 비밀번호 로그인: 잠금 해제 + 비밀번호 변경 강제(pwInitYn=Y → 화면이 변경 화면으로 보낸다). */
    private LoginUser tempPasswordLogin(CmUser user, LocalDateTime now) {
        user.recordTempPasswordLogin(now.plus(props.tempPasswordValidity()), now);
        audit.logAuth(AuditLogger.LOGIN, user.getLoginId(), AuditLogger.SUCCESS, "TEMP_PASSWORD");
        return toLoginUser(user, now);
    }

    @Transactional(noRollbackFor = ApiException.class)
    public LoginUser changePassword(LoginUser current, String currentPassword, String newPassword) {
        if (isBlank(currentPassword) || newPassword == null) {
            throw new ApiException(ErrorCode.VALIDATION_FAILED, "현재 비밀번호와 새 비밀번호를 입력해 주세요.");
        }
        CmUser user = loadActive(current);
        LocalDateTime now = now();
        // 임시 비밀번호로 들어온 사용자는 기존 비밀번호를 모르므로 임시 비밀번호를 현재 비밀번호로 받는다.
        String tempHash = user.validTempPasswordHash(now);
        if (!safeMatches(currentPassword, user.getPasswordHash())
                && (tempHash == null || !safeMatches(currentPassword, tempHash))) {
            audit.logAuth(AuditLogger.PW_CHANGE, user.getLoginId(), AuditLogger.FAIL, "CURRENT_MISMATCH");
            throw new ApiException(ErrorCode.CURRENT_PASSWORD_MISMATCH);
        }
        PasswordPolicy.check(newPassword);
        // 현재 비밀번호와 직전 비밀번호 재사용 금지(Q-115). 임시 비밀번호도 새 비밀번호로 쓸 수 없다.
        if (safeMatches(newPassword, user.getPasswordHash())
                || (user.getPrevPasswordHash() != null && safeMatches(newPassword, user.getPrevPasswordHash()))
                || (tempHash != null && safeMatches(newPassword, tempHash))) {
            throw new ApiException(ErrorCode.PASSWORD_REUSED);
        }
        user.changePassword(encoder.encode(newPassword), now);
        audit.logAuth(AuditLogger.PW_CHANGE, user.getLoginId(), AuditLogger.SUCCESS, null);
        return current.withPasswordChanged();
    }

    /** 90일 알람에서 현재 비밀번호 유지 → 갱신한 것으로 본다(Q-115). 첫 로그인 변경은 건너뛸 수 없다. */
    @Transactional
    public LoginUser keepPassword(LoginUser current) {
        CmUser user = loadActive(current);
        if (user.isPasswordChangeRequired()) {
            throw new ApiException(ErrorCode.PASSWORD_CHANGE_REQUIRED, "첫 로그인 시에는 비밀번호를 반드시 변경해야 합니다.");
        }
        user.keepPassword(now());
        audit.logAuth(AuditLogger.PW_KEEP, user.getLoginId(), AuditLogger.SUCCESS, null);
        return current.withPasswordChanged();
    }

    public void logout(LoginUser current) {
        audit.logAuth(AuditLogger.LOGOUT, current.loginId(), AuditLogger.SUCCESS, null);
    }

    private CmUser loadActive(LoginUser current) {
        CmUser user = users.findByLoginIdForUpdate(current.loginId())
                .orElseThrow(() -> new ApiException(ErrorCode.UNAUTHENTICATED));
        if (!user.isActive() || user.isLocked()) {
            throw new ApiException(ErrorCode.UNAUTHENTICATED);
        }
        return user;
    }

    private LoginUser toLoginUser(CmUser user, LocalDateTime now) {
        List<String> roleCds = jdbc.queryForList("""
                SELECT ur.role_cd FROM tb_cm_user_role_s ur
                  JOIN tb_cm_role_m r ON r.role_cd = ur.role_cd
                 WHERE ur.login_id = ? AND ur.use_yn = 'Y' AND r.use_yn = 'Y'
                 ORDER BY 1
                """, String.class, user.getLoginId());
        List<String> moduleCds = jdbc.queryForList("""
                SELECT module_cd FROM tb_cm_user_module_s
                 WHERE login_id = ? AND use_yn = 'Y' AND revoke_dt IS NULL
                   AND start_date <= CURRENT_DATE
                   AND (end_date IS NULL OR end_date >= CURRENT_DATE)
                 ORDER BY 1
                """, String.class, user.getLoginId());
        boolean changeRequired = user.isPasswordChangeRequired();
        boolean expired = !changeRequired
                && (user.getPwChgDt() == null
                    || user.getPwChgDt().isBefore(now.minus(props.passwordChangeInterval())));
        return new LoginUser(user.getLoginId(), user.getUserNm(), user.getDeptCd(),
                roleCds, moduleCds, yn(changeRequired), yn(expired));
    }

    /** 시드의 자리표시 값처럼 해시 형식이 아니면 불일치로 본다. */
    private boolean safeMatches(String raw, String hash) {
        try {
            return hash != null && encoder.matches(raw, hash);
        } catch (IllegalArgumentException e) {
            return false;
        }
    }

    /** 남은 횟수는 등록된 ID일 때만 메시지에 넣는다(D-AUTH-9). 오류 본문에 별도 필드를 두지 않는다. */
    private static ApiException badCredentials(Integer remaining) {
        return new ApiException(ErrorCode.INVALID_CREDENTIALS, remaining == null
                ? BAD_CREDENTIALS_MESSAGE
                : BAD_CREDENTIALS_MESSAGE + " (남은 시도 " + remaining + "회)");
    }

    private ApiException locked() {
        return new ApiException(ErrorCode.ACCOUNT_LOCKED,
                "로그인에 " + props.maxLoginFailures() + "회 연속 실패해 계정이 잠겼습니다. "
                        + "비밀번호 찾기로 임시 비밀번호를 받거나 관리자에게 잠금 해제를 요청해 주세요.");
    }

    private static String yn(boolean b) {
        return b ? "Y" : "N";
    }

    private static boolean isBlank(String s) {
        return s == null || s.isBlank();
    }

    static LocalDateTime now() {
        return LocalDateTime.now(KST);
    }
}
