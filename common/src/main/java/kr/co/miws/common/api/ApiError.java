package kr.co.miws.common.api;

import java.util.List;

/**
 * 모든 API 오류 응답 본문: {@code { code, message, fieldErrors: [{ field, code, message }] }}.
 * 세 필드는 항상 있다. 필드 오류가 없으면 {@code fieldErrors}는 빈 배열이다. 다른 필드를 덧붙이지 않는다.
 */
public record ApiError(String code, String message, List<FieldError> fieldErrors) {

    public ApiError {
        fieldErrors = fieldErrors == null ? List.of() : List.copyOf(fieldErrors);
    }

    public static ApiError of(ErrorCode code, String message) {
        return new ApiError(code.name(), message == null ? code.defaultMessage() : message, List.of());
    }

    /**
     * 입력 항목 하나의 오류. {@code field}는 요청 JSON 필드 이름(camelCase), {@code code}는 {@link FieldErrorCode}.
     */
    public record FieldError(String field, String code, String message) {

        public static FieldError of(String field, FieldErrorCode code, String message) {
            return new FieldError(field, code.name(), message);
        }
    }
}
