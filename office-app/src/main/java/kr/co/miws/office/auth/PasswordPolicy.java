package kr.co.miws.office.auth;

import java.util.regex.Pattern;
import kr.co.miws.common.api.ApiException;
import kr.co.miws.common.api.ErrorCode;

/**
 * 비밀번호 정책(기획서 data-model §2.1, V2 주석): 8자 이상 + 영문 + 숫자 + 특수문자.
 * 허용 문자를 공백 없는 ASCII(0x21~0x7E)로, 최대 길이를 64자로 둔 것은 제안(미확정)이다.
 * (bcrypt는 72바이트까지만 쓰므로 ASCII 64자면 안전하다.)
 */
final class PasswordPolicy {

    static final int MIN_LENGTH = 8;
    static final int MAX_LENGTH = 64;

    private static final Pattern ALLOWED = Pattern.compile("^[\\x21-\\x7E]+$");
    private static final Pattern LETTER = Pattern.compile("[A-Za-z]");
    private static final Pattern DIGIT = Pattern.compile("[0-9]");
    private static final Pattern SPECIAL = Pattern.compile("[^A-Za-z0-9]");

    static final String MESSAGE =
            "비밀번호는 8~64자이며 영문, 숫자, 특수문자를 모두 포함해야 합니다(공백·한글 불가).";

    private PasswordPolicy() {
    }

    static boolean satisfies(String pw) {
        return pw != null
                && pw.length() >= MIN_LENGTH
                && pw.length() <= MAX_LENGTH
                && ALLOWED.matcher(pw).matches()
                && LETTER.matcher(pw).find()
                && DIGIT.matcher(pw).find()
                && SPECIAL.matcher(pw).find();
    }

    static void check(String pw) {
        if (!satisfies(pw)) {
            throw new ApiException(ErrorCode.PASSWORD_POLICY, MESSAGE);
        }
    }
}
