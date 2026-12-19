package kr.co.miws.homepage.inquiry;

import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.util.unit.DataSize;

/**
 * 문의 접수 설정(application.yml {@code miworks.inquiry.*}).
 *
 * @param rateLimit IP별 제출 횟수 제한(제안)
 * @param trustForwardedFor 신뢰할 수 있는 프록시 뒤에 있을 때만 true. true면 X-Forwarded-For 마지막 값을 IP로 쓴다.
 * @param attachment 첨부 개수·크기 제한(확정 2026-12-19, docs/intent/homepage-attachment.md)
 */
@ConfigurationProperties(prefix = "miworks.inquiry")
public record InquiryProperties(RateLimit rateLimit, boolean trustForwardedFor, Attachment attachment) {

    public InquiryProperties {
        if (rateLimit == null) {
            rateLimit = new RateLimit(true, 5, Duration.ofMinutes(10));
        }
        if (attachment == null) {
            attachment = new Attachment(3, DataSize.ofMegabytes(20));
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

    /**
     * @param maxCount 한 문의의 최대 첨부 개수
     * @param maxTotalSize 첨부 크기 합계 상한
     */
    public record Attachment(int maxCount, DataSize maxTotalSize) {
        public Attachment {
            if (maxCount <= 0) {
                maxCount = 3;
            }
            if (maxTotalSize == null || maxTotalSize.toBytes() <= 0) {
                maxTotalSize = DataSize.ofMegabytes(20);
            }
        }
    }
}
