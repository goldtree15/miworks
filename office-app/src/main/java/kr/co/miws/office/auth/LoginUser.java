package kr.co.miws.office.auth;

import java.io.Serial;
import java.io.Serializable;
import java.util.List;

/**
 * 세션에 보관하는 로그인 사용자. 비밀번호·해시·개인정보(휴대폰 등)는 넣지 않는다.
 *
 * @param roles   활성 역할 코드(tb_cm_user_role_s ∩ tb_cm_role_m, use_yn='Y')
 * @param modules 오늘 기준 유효한 모듈 사용권한(SYS_CD: GW/ERP/...)
 */
public record LoginUser(
        Long seq,
        String loginId,
        String userNm,
        String deptCd,
        List<String> roles,
        List<String> modules,
        boolean passwordChangeRequired,
        boolean passwordExpired) implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    public LoginUser withPasswordChanged() {
        return new LoginUser(seq, loginId, userNm, deptCd, roles, modules, false, false);
    }
}
