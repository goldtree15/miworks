package kr.co.miws.office.auth;

import org.springframework.http.HttpStatus;

/** 인증 처리 중 클라이언트에 그대로 알릴 오류. 메시지에 개인정보·비밀번호를 넣지 않는다. */
public class AuthException extends RuntimeException {

    private final HttpStatus status;
    private final String code;
    private final Integer remainingAttempts;

    public AuthException(HttpStatus status, String code, String message) {
        this(status, code, message, null);
    }

    public AuthException(HttpStatus status, String code, String message, Integer remainingAttempts) {
        super(message);
        this.status = status;
        this.code = code;
        this.remainingAttempts = remainingAttempts;
    }

    public HttpStatus getStatus() {
        return status;
    }

    public String getCode() {
        return code;
    }

    public Integer getRemainingAttempts() {
        return remainingAttempts;
    }
}
