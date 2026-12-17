package kr.co.miws.homepage.inquiry;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.stereotype.Component;

/**
 * 요청 IP 판별. X-Forwarded-For는 trust-forwarded-for=true일 때만 믿는다.
 * 프록시가 여러 단이면 다시 설계한다.
 */
@Component
public class ClientIpResolver {

    private final boolean trustForwardedFor;

    public ClientIpResolver(InquiryProperties properties) {
        this.trustForwardedFor = properties.trustForwardedFor();
    }

    public String resolve(HttpServletRequest request) {
        if (trustForwardedFor) {
            String xff = request.getHeader("X-Forwarded-For");
            if (xff != null && !xff.isBlank()) {
                // 신뢰 프록시 1단 전제: 프록시가 덧붙인 마지막 값만 믿는다(앞쪽 값은 클라이언트가 위조 가능).
                String[] parts = xff.split(",");
                String last = parts[parts.length - 1].strip();
                if (!last.isEmpty()) {
                    return last;
                }
            }
        }
        return request.getRemoteAddr();
    }
}
