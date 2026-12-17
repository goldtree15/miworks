package kr.co.miws.homepage.inquiry;

import java.util.List;

/**
 * 공개 API 오류 본문: {@code { code, message, fieldErrors:[{field, code, message}] }}.
 */
public record ApiError(String code, String message, List<FieldError> fieldErrors) {

    public static final String VALIDATION_FAILED = "VALIDATION_FAILED";
    public static final String INVALID_REQUEST = "INVALID_REQUEST";
    public static final String RATE_LIMITED = "RATE_LIMITED";

    /** code: REQUIRED, TOO_LONG, INVALID_FORMAT, INVALID_CODE, CONSENT_REQUIRED */
    public record FieldError(String field, String code, String message) {
    }
}
