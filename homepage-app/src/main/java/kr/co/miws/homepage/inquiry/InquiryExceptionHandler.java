package kr.co.miws.homepage.inquiry;

import java.util.List;
import kr.co.miws.common.api.ApiError;
import kr.co.miws.common.api.ErrorCode;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.HttpMediaTypeNotSupportedException;
import org.springframework.web.multipart.MultipartException;
import org.springframework.web.multipart.support.MissingServletRequestPartException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/** 문의 API 전용 오류 응답. 요청 본문(개인정보)은 로그에 남기지 않는다. */
@RestControllerAdvice(assignableTypes = InquiryController.class)
public class InquiryExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(InquiryExceptionHandler.class);

    @ExceptionHandler(InquiryValidationException.class)
    public ResponseEntity<ApiError> validation(InquiryValidationException e) {
        return ResponseEntity.badRequest().body(
                new ApiError(ErrorCode.VALIDATION_FAILED.name(), "입력 값을 확인해 주세요.", e.getFieldErrors()));
    }

    @ExceptionHandler({HttpMessageNotReadableException.class, HttpMediaTypeNotSupportedException.class,
            MissingServletRequestPartException.class, MultipartException.class})
    public ResponseEntity<ApiError> unreadable(Exception e) {
        return ResponseEntity.badRequest().body(
                new ApiError(ErrorCode.INVALID_REQUEST.name(), "요청 형식이 올바르지 않습니다.", List.of()));
    }

    @ExceptionHandler(RateLimitExceededException.class)
    public ResponseEntity<ApiError> rateLimited(RateLimitExceededException e) {
        log.warn("문의 제출 횟수 제한 초과");
        long seconds = Math.max(1, (e.getRetryAfter().toMillis() + 999) / 1000);
        return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                .header(HttpHeaders.RETRY_AFTER, Long.toString(seconds))
                .body(new ApiError(ErrorCode.RATE_LIMITED.name(), "잠시 후 다시 시도해 주세요.", List.of()));
    }
}
