package kr.co.miws.office.web;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.ConstraintViolationException;
import java.util.List;
import kr.co.miws.common.api.ApiError;
import kr.co.miws.common.api.ApiException;
import kr.co.miws.common.api.ErrorCode;
import kr.co.miws.common.api.FieldErrorCode;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.BindException;
import org.springframework.web.HttpMediaTypeNotSupportedException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

/**
 * office-app 전체 API의 오류 응답을 한 곳에서 만든다. 형식은 항상 {@link ApiError}.
 * 컨트롤러·서비스는 {@link ApiException}만 던지고, 기능별 예외 핸들러를 만들지 않는다.
 * 요청 본문(개인정보 가능)은 로그에 남기지 않는다.
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(ApiException.class)
    public ResponseEntity<ApiError> api(ApiException e) {
        return body(e.getErrorCode(), e.toBody());
    }

    /** @Valid 요청 본문(MethodArgumentNotValidException)과 @ModelAttribute 검색 조건(BindException). */
    @ExceptionHandler(BindException.class)
    public ResponseEntity<ApiError> invalid(BindException e) {
        List<ApiError.FieldError> fields = e.getFieldErrors().stream()
                .map(f -> {
                    FieldErrorCode code = fieldCode(f.getCode());
                    return ApiError.FieldError.of(f.getField(), code, fieldMessage(f, code));
                })
                .toList();
        return body(ErrorCode.VALIDATION_FAILED, new ApiError(ErrorCode.VALIDATION_FAILED.name(),
                ErrorCode.VALIDATION_FAILED.defaultMessage(), fields));
    }

    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<ApiError> constraint(ConstraintViolationException e) {
        return body(ErrorCode.VALIDATION_FAILED, ApiError.of(ErrorCode.VALIDATION_FAILED, null));
    }

    @ExceptionHandler({HttpMessageNotReadableException.class, HttpMediaTypeNotSupportedException.class,
            MissingServletRequestParameterException.class, MethodArgumentTypeMismatchException.class})
    public ResponseEntity<ApiError> unreadable(Exception e) {
        return body(ErrorCode.INVALID_REQUEST, ApiError.of(ErrorCode.INVALID_REQUEST, null));
    }

    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    public ResponseEntity<ApiError> method(HttpRequestMethodNotSupportedException e) {
        return body(ErrorCode.METHOD_NOT_ALLOWED, ApiError.of(ErrorCode.METHOD_NOT_ALLOWED, null));
    }

    @ExceptionHandler(NoResourceFoundException.class)
    public ResponseEntity<ApiError> noResource(NoResourceFoundException e) {
        return body(ErrorCode.NOT_FOUND, ApiError.of(ErrorCode.NOT_FOUND, null));
    }

    /** 동시 등록으로 UNIQUE 제약에 걸린 경우. 서비스의 사전 중복 검사를 통과한 경합만 여기로 온다. */
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ApiError> integrity(DataIntegrityViolationException e) {
        log.warn("데이터 무결성 위반: {}", e.getMostSpecificCause().getClass().getSimpleName());
        return body(ErrorCode.DUPLICATE_KEY, ApiError.of(ErrorCode.DUPLICATE_KEY, null));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiError> unexpected(Exception e) {
        log.error("처리하지 못한 오류", e);
        return body(ErrorCode.INTERNAL_ERROR, ApiError.of(ErrorCode.INTERNAL_ERROR, null));
    }

    private static ResponseEntity<ApiError> body(ErrorCode code, ApiError error) {
        return ResponseEntity.status(code.status()).body(error);
    }

    /**
     * 필드 오류 문구. 제약에 직접 쓴 message가 있으면 그것, 없으면 코드별 한국어 문구(요청 언어와 상관없이 같게).
     */
    static String fieldMessage(org.springframework.validation.FieldError f, FieldErrorCode code) {
        java.util.Map<String, Object> attrs = java.util.Map.of();
        String template = null;
        if (f.contains(ConstraintViolation.class)) {
            ConstraintViolation<?> v = f.unwrap(ConstraintViolation.class);
            attrs = v.getConstraintDescriptor().getAttributes();
            template = v.getMessageTemplate();
        }
        if (template != null && !template.startsWith("{")) {
            return template;
        }
        return switch (code) {
            case REQUIRED -> "필수 입력 항목입니다.";
            case TOO_LONG -> attrs.get("max") + "자 이하로 입력해 주세요.";
            case OUT_OF_RANGE -> "허용 범위를 벗어났습니다.";
            case INVALID_CODE -> "허용되지 않는 값입니다.";
            default -> "형식이 올바르지 않습니다.";
        };
    }

    /** Bean Validation 제약 이름 → 필드 오류 코드. 표에 없는 제약은 쓰지 않는다(docs/api-guide.md 검증 표). */
    static FieldErrorCode fieldCode(String constraint) {
        return switch (constraint == null ? "" : constraint) {
            case "NotNull", "NotBlank", "NotEmpty" -> FieldErrorCode.REQUIRED;
            case "Size" -> FieldErrorCode.TOO_LONG;
            case "Min", "Max", "PositiveOrZero", "Positive" -> FieldErrorCode.OUT_OF_RANGE;
            case "YnCode" -> FieldErrorCode.INVALID_CODE;
            default -> FieldErrorCode.INVALID_FORMAT;
        };
    }
}
