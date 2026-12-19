package kr.co.miws.office.auth;

import java.io.Serial;
import java.io.Serializable;
import java.util.List;

/**
 * 세션에 보관하는 로그인 사용자(응답 JSON도 이 형태). 비밀번호·해시·개인정보(휴대폰 등)는 넣지 않는다.
 *
 * @param roleCds     활성 역할 코드(tb_cm_user_role_s ∩ tb_cm_role_m, use_yn='Y')
 * @param moduleCds   오늘 기준 유효한 모듈 사용권한(SYS_CD: GW/ERP/...)
 * @param pwInitYn    Y면 첫 로그인 비밀번호 변경 전(tb_cm_user_m.pw_init_yn). 변경 전에는 인증 API만 허용
 * @param pwExpiredYn Y면 비밀번호 변경 후 90일 경과(알람만, 막지 않음)
 */
public record LoginUser(
        String loginId,
        String userNm,
        String deptCd,
        List<String> roleCds,
        List<String> moduleCds,
        String pwInitYn,
        String pwExpiredYn) implements Serializable {

    @Serial
    private static final long serialVersionUID = 3L;

    public boolean passwordChangeRequired() {
        return "Y".equals(pwInitYn);
    }

    public LoginUser withPasswordChanged() {
        return new LoginUser(loginId, userNm, deptCd, roleCds, moduleCds, "N", "N");
    }
}
