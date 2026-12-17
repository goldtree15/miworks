package kr.co.miws.homepage.inquiry;

import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * 문의 접수 설정(application.yml {@code miworks.inquiry.*}).
 *
 * @param rateLimit IP별 제출 횟수 제한(제안)
 * @param trustForwardedFor 신뢰할 수 있는 프록시 뒤에 있을 때만 true. true면 X-Forwarded-For 첫 값을 IP로 쓴다.
 */
@ConfigurationProperties(prefix = "miworks.inquiry")
public record InquiryProperties(RateLimit rateLimit, boolean trustForwardedFor) {

    public InquiryProperties {
        if (rateLimit == null) {
            rateLimit = new RateLimit(true, 5, Duration.ofMinutes(10));
        }
    }

    public record RateLimit(boolean enabled, int maxRequests, Duration window) {
        public RateLimit {
            if (maxRequests <= 0) {
                maxRequests = 5;
            }
            if (window == null || window.isZero() || window.isNegative()) {
                window = Duration.ofMinutes(10);
            }
        }
    }
}
