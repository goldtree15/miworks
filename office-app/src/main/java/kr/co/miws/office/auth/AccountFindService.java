package kr.co.miws.office.auth;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.List;
import kr.co.miws.common.api.ApiException;
import kr.co.miws.common.api.ErrorCode;
import kr.co.miws.common.api.FieldErrorCode;
import kr.co.miws.common.audit.AuditLogger;
import kr.co.miws.office.sms.SmsSendException;
import kr.co.miws.office.sms.SmsSender;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * ID 찾기·비밀번호 찾기(2026-12-19 결정, docs/decisions.md D-AUTH-17~21).
 *
 * <ul>
 *   <li>계정 존재 노출 금지(D-AUTH-9와 같은 원칙): 일치 여부·휴대전화 등록 여부와 상관없이 같은 응답(204)을 준다.
 *       실제 발송 여부는 감사 로그로만 남긴다.</li>
 *   <li>문자는 사원 정보에 등록된 휴대전화로만 보낸다. 사용자가 입력한 번호로는 보내지 않는다(본인 확인 불가).</li>
 *   <li>임시 비밀번호는 기존 비밀번호를 바꾸지 않고 따로 저장한다(30분 유효). 남이 요청해도 본인이 막히지 않는다.</li>
 *   <li>같은 사용자에게 하루(KST) 5회까지만 보낸다(ID·비밀번호 각각). 넘으면 같은 응답을 주고 보내지 않는다.</li>
 *   <li>번호·임시 비밀번호는 로그·응답·감사 로그에 남기지 않는다.</li>
 * </ul>
 */
@Service
public class AccountFindService {

    private static final Logger log = LoggerFactory.getLogger(AccountFindService.class);

    /** 헷갈리는 글자(0/O, 1/l/I)를 뺀 임시 비밀번호 문자. 비밀번호 정책(영문·숫자·특수문자)을 만족하게 만든다. */
    private static final String UPPER = "ABCDEFGHJKLMNPQRSTUVWXYZ";
    private static final String LOWER = "abcdefghijkmnpqrstuvwxyz";
    private static final String DIGITS = "23456789";
    private static final String SPECIALS = "!@#$%*";
    private static final int TEMP_PASSWORD_LENGTH = 10;
    private static final String SMS_PREFIX = "[엠아이웍스] ";

    private final CmUserRepository users;
    private final PasswordEncoder encoder;
    private final AuditLogger audit;
    private final JdbcTemplate jdbc;
    private final AuthProperties props;
    private final SmsSender sms;
    private final SecureRandom random = new SecureRandom();

    public AccountFindService(CmUserRepository users, PasswordEncoder encoder, AuditLogger audit,
                              JdbcTemplate jdbc, AuthProperties props, SmsSender sms) {
        this.users = users;
        this.encoder = encoder;
        this.audit = audit;
        this.jdbc = jdbc;
        this.props = props;
        this.sms = sms;
    }

    /** 비밀번호 찾기: 로그인 ID의 등록 휴대전화로 임시 비밀번호를 보낸다. 결과는 항상 같다(반환값 없음). */
    @Transactional
    public void resetPassword(String loginId) {
        String id = loginId.trim();
        CmUser user = users.findByLoginIdForUpdate(id).orElse(null);
        if (user == null) {
            // 입력한 ID는 남기지 않는다(로그인 실패와 같은 원칙).
            audit.logAuth(AuditLogger.PW_RESET, null, AuditLogger.FAIL, "UNKNOWN_ID");
            return;
        }
        String reason = notSendableReason(user, AuditLogger.PW_RESET);
        if (reason != null) {
            audit.logAuth(AuditLogger.PW_RESET, id, AuditLogger.FAIL, reason);
            return;
        }
        LocalDateTime now = AuthService.now();
        String temp = newTempPassword();
        user.issueTempPassword(encoder.encode(temp), now.plus(props.tempPasswordValidity()), now);
        send(user, SMS_PREFIX + "임시 비밀번호: " + temp + " (" + props.tempPasswordValidity().toMinutes()
                + "분 유효). 로그인 후 비밀번호를 변경해 주세요.");
        audit.logAuth(AuditLogger.PW_RESET, id, AuditLogger.SUCCESS, null);
    }

    /**
     * ID 찾기: 이름 + (사번 또는 휴대전화)가 일치하는 계정의 등록 휴대전화로 로그인 ID를 보낸다. 결과는 항상 같다.
     * 사번·휴대전화는 둘 중 하나만 받는다.
     */
    @Transactional
    public void findLoginId(String userNm, String empNo, String mobileTel) {
        boolean byEmpNo = !isBlank(empNo);
        boolean byMobile = !isBlank(mobileTel);
        if (byEmpNo == byMobile) {
            throw ApiException.field(byEmpNo ? "mobileTel" : "empNo", FieldErrorCode.REQUIRED,
                    "사번 또는 휴대전화 번호 중 하나만 입력해 주세요.");
        }
        String name = userNm.trim();
        List<CmUser> matches = byEmpNo
                ? users.findForIdFindByEmpNo(name, empNo.trim())
                : users.findForIdFindByMobileTel(name, digitsOnly(mobileTel));
        if (matches.isEmpty()) {
            audit.logAuth(AuditLogger.ID_FIND, null, AuditLogger.FAIL, byEmpNo ? "NO_MATCH_EMP_NO" : "NO_MATCH_MOBILE");
            return;
        }
        for (CmUser user : matches) {
            String reason = notSendableReason(user, AuditLogger.ID_FIND);
            if (reason != null) {
                audit.logAuth(AuditLogger.ID_FIND, user.getLoginId(), AuditLogger.FAIL, reason);
                continue;
            }
            send(user, SMS_PREFIX + "로그인 ID: " + user.getLoginId());
            audit.logAuth(AuditLogger.ID_FIND, user.getLoginId(), AuditLogger.SUCCESS,
                    byEmpNo ? "BY_EMP_NO" : "BY_MOBILE");
        }
    }

    /** 보낼 수 없으면 감사 로그 사유 코드, 보낼 수 있으면 null. */
    private String notSendableReason(CmUser user, String actionCd) {
        if (!user.isActive()) {
            return "DISABLED";
        }
        if (!user.hasMobileTel()) {
            return "NO_MOBILE";
        }
        if (sentToday(actionCd, user.getLoginId()) >= props.accountFindDailyLimit()) {
            return "DAILY_LIMIT";
        }
        return null;
    }

    private int sentToday(String actionCd, String loginId) {
        LocalDateTime startOfDay = AuthService.now().toLocalDate().atStartOfDay();
        Integer n = jdbc.queryForObject("""
                SELECT COUNT(*) FROM tb_cm_audit_h
                 WHERE action_cd = ? AND login_id = ? AND result_cd = 'SUCCESS' AND reg_dt >= ?
                """, Integer.class, actionCd, loginId, startOfDay);
        return n == null ? 0 : n;
    }

    /** 발송 실패는 500으로 알리고 트랜잭션을 되돌린다(임시 비밀번호가 저장만 되고 전달되지 않는 일을 막는다). */
    private void send(CmUser user, String text) {
        try {
            sms.send(user.getMobileTel(), text);
        } catch (SmsSendException e) {
            log.error("문자 발송 실패(login_id={}): {}", user.getLoginId(), e.getMessage());
            throw new ApiException(ErrorCode.INTERNAL_ERROR, "문자 발송에 실패했습니다. 잠시 후 다시 시도해 주세요.");
        }
    }

    String newTempPassword() {
        String all = UPPER + LOWER + DIGITS + SPECIALS;
        char[] pw = new char[TEMP_PASSWORD_LENGTH];
        pw[0] = pick(UPPER);
        pw[1] = pick(LOWER);
        pw[2] = pick(DIGITS);
        pw[3] = pick(SPECIALS);
        for (int i = 4; i < pw.length; i++) {
            pw[i] = pick(all);
        }
        for (int i = pw.length - 1; i > 0; i--) {
            int j = random.nextInt(i + 1);
            char t = pw[i];
            pw[i] = pw[j];
            pw[j] = t;
        }
        return new String(pw);
    }

    private char pick(String chars) {
        return chars.charAt(random.nextInt(chars.length()));
    }

    static String digitsOnly(String s) {
        return s.replaceAll("[^0-9]", "");
    }

    private static boolean isBlank(String s) {
        return s == null || s.isBlank();
    }
}
