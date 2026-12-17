package kr.co.miws.homepage.inquiry;

import jakarta.servlet.http.HttpServletRequest;
import java.time.Duration;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** 홈페이지 공개 문의 접수 API. 계약: docs/api/homepage-inquiry.openapi.yaml */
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
        String ip = ipResolver.resolve(http);
        Duration wait = rateLimiter.checkBlocked(ip);
        if (wait != null) {
            throw new RateLimitExceededException(wait);
        }
        InquirySubmitResponse response = service.submit(request);
        rateLimiter.record(ip);
        return response;
    }
}
