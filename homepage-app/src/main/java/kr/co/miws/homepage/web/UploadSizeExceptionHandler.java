package kr.co.miws.homepage.web;

import kr.co.miws.common.api.ApiError;
import kr.co.miws.common.api.ErrorCode;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

/**
 * multipart 요청이 서버 상한(spring.servlet.multipart.*)을 넘을 때. 컨트롤러에 닿기 전에 나므로 전역으로 처리한다.
 */
@RestControllerAdvice
public class UploadSizeExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(UploadSizeExceptionHandler.class);

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<ApiError> tooLarge(MaxUploadSizeExceededException e) {
        log.warn("업로드 크기 상한 초과");
        return ResponseEntity.status(HttpStatus.PAYLOAD_TOO_LARGE).body(ApiError.of(ErrorCode.PAYLOAD_TOO_LARGE, null));
    }
}
