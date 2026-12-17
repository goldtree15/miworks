package kr.co.miws.office.auth;

import com.fasterxml.jackson.annotation.JsonInclude;

/** office-app 공통 오류 응답. */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record ApiError(String code, String message, Integer remainingAttempts) {

    public static final String INVALID_REQUEST = "INVALID_REQUEST";
    public static final String VALIDATION_FAILED = "VALIDATION_FAILED";
    public static final String INVALID_CREDENTIALS = "INVALID_CREDENTIALS";
    public static final String ACCOUNT_LOCKED = "ACCOUNT_LOCKED";
    public static final String ACCOUNT_DISABLED = "ACCOUNT_DISABLED";
    public static final String UNAUTHENTICATED = "UNAUTHENTICATED";
    public static final String ACCESS_DENIED = "ACCESS_DENIED";
    public static final String CSRF_INVALID = "CSRF_INVALID";
    public static final String PASSWORD_CHANGE_REQUIRED = "PASSWORD_CHANGE_REQUIRED";
    public static final String PASSWORD_POLICY = "PASSWORD_POLICY";
    public static final String PASSWORD_REUSED = "PASSWORD_REUSED";
    public static final String CURRENT_PASSWORD_MISMATCH = "CURRENT_PASSWORD_MISMATCH";

    public static ApiError of(String code, String message) {
        return new ApiError(code, message, null);
    }
}
