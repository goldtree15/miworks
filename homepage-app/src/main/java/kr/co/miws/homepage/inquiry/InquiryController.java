package kr.co.miws.homepage.inquiry;

import jakarta.servlet.http.HttpServletRequest;
import java.time.Duration;
import java.util.List;
import java.util.function.Supplier;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

/**
 * 홈페이지 공개 문의 접수 API. 계약: docs/api/homepage-inquiry.openapi.yaml
 *
 * <p>첨부가 없으면 JSON, 첨부가 있으면 multipart(part {@code inquiry}=JSON, part {@code files}=파일)로 받는다.
 * 두 방식 모두 검증 순서는 같다: 제출 횟수 제한 → 허니팟 → 입력·첨부 검증 → 저장.
 */
@RestController
@RequestMapping("/api/public/inquiries")
public class InquiryController {

    private final InquiryService service;
    private final InquiryRateLimiter rateLimiter;
    private final ClientIpResolver ipResolver;

    public InquiryController(InquiryService service, InquiryRateLimiter rateLimiter, ClientIpResolver ipResolver) {
        this.service = service;
        this.rateLimiter = rateLimiter;
        this.ipResolver = ipResolver;
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public InquirySubmitResponse submit(@RequestBody InquirySubmitRequest request, HttpServletRequest http) {
        return limited(http, () -> service.submit(request));
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public InquirySubmitResponse submitWithFiles(@RequestPart("inquiry") InquirySubmitRequest request,
            @RequestPart(value = "files", required = false) List<MultipartFile> files, HttpServletRequest http) {
        return limited(http, () -> service.submit(request, files));
    }

    private InquirySubmitResponse limited(HttpServletRequest http, Supplier<InquirySubmitResponse> action) {
        String ip = ipResolver.resolve(http);
        Duration wait = rateLimiter.checkBlocked(ip);
        if (wait != null) {
            throw new RateLimitExceededException(wait);
        }
        InquirySubmitResponse response = action.get();
        rateLimiter.record(ip);
        return response;
    }
}
