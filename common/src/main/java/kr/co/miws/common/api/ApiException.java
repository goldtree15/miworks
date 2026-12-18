package kr.co.miws.common.api;

import java.util.List;

/**
 * 클라이언트에 그대로 알릴 업무·인증 오류. 서비스는 이 예외 하나만 던진다(기능별 예외 클래스를 만들지 않는다).
 * 메시지에 개인정보·비밀번호·내부 정보(SQL 등)를 넣지 않는다.
 */
public class ApiException extends RuntimeException {

    private final ErrorCode errorCode;
    private final List<ApiError.FieldError> fieldErrors;

    public ApiException(ErrorCode errorCode) {
        this(errorCode, null, List.of());
    }

    public ApiException(ErrorCode errorCode, String message) {
        this(errorCode, message, List.of());
    }

    public ApiException(ErrorCode errorCode, String message, List<ApiError.FieldError> fieldErrors) {
        super(message == null ? errorCode.defaultMessage() : message);
        this.errorCode = errorCode;
        this.fieldErrors = fieldErrors == null ? List.of() : List.copyOf(fieldErrors);
    }

    /** 입력 항목 하나의 오류(400 VALIDATION_FAILED). */
    public static ApiException field(String field, FieldErrorCode code, String message) {
        return new ApiException(ErrorCode.VALIDATION_FAILED, null,
                List.of(ApiError.FieldError.of(field, code, message)));
    }

    public static ApiException notFound(String what) {
        return new ApiException(ErrorCode.NOT_FOUND, what + "을(를) 찾을 수 없습니다.");
    }

    public ErrorCode getErrorCode() {
        return errorCode;
    }

    public List<ApiError.FieldError> getFieldErrors() {
        return fieldErrors;
    }

    public ApiError toBody() {
        return new ApiError(errorCode.name(), getMessage(), fieldErrors);
    }
}
