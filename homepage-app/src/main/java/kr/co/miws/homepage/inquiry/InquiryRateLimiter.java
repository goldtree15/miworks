package kr.co.miws.homepage.inquiry;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.stereotype.Component;

/**
 * IP별 슬라이딩 윈도 제출 제한(메모리, 단일 인스턴스 전제·제안).
 *
 * <p>허용된 제출(저장 성공 + 허니팟 가짜 성공)만 센다. 400 검증 실패는 세지 않는다.
 * 서버를 여러 대로 늘리면 공유 저장소(예: Redis)로 바꿔야 한다.
 */
@Component
public class InquiryRateLimiter {

    private static final int CLEANUP_EVERY = 200;

    private final InquiryProperties.RateLimit config;
    private final Clock clock;
    private final Map<String, Deque<Instant>> hits = new ConcurrentHashMap<>();
    private final AtomicInteger calls = new AtomicInteger();

    public InquiryRateLimiter(InquiryProperties properties, Clock clock) {
        this.config = properties.rateLimit();
        this.clock = clock;
    }

    /** 제한에 걸리면 다시 시도할 수 있을 때까지 남은 시간, 아니면 null. */
    public Duration checkBlocked(String ip) {
        if (!config.enabled()) {
            return null;
        }
        maybeCleanup();
        Instant now = clock.instant();
        Deque<Instant> q = hits.get(ip);
        if (q == null) {
            return null;
        }
        synchronized (q) {
            evict(q, now);
            if (q.size() < config.maxRequests()) {
                return null;
            }
            Duration wait = Duration.between(now, q.peekFirst().plus(config.window()));
            return wait.isNegative() ? Duration.ZERO : wait;
        }
    }

    public void record(String ip) {
        if (!config.enabled()) {
            return;
        }
        Deque<Instant> q = hits.computeIfAbsent(ip, k -> new ArrayDeque<>());
        synchronized (q) {
            q.addLast(clock.instant());
        }
    }

    /** 테스트용 초기화. */
    void reset() {
        hits.clear();
    }

    private void evict(Deque<Instant> q, Instant now) {
        Instant cutoff = now.minus(config.window());
        while (!q.isEmpty() && !q.peekFirst().isAfter(cutoff)) {
            q.pollFirst();
        }
    }

    private void maybeCleanup() {
        if (calls.incrementAndGet() % CLEANUP_EVERY != 0) {
            return;
        }
        Instant now = clock.instant();
        hits.entrySet().removeIf(e -> {
            Deque<Instant> q = e.getValue();
            synchronized (q) {
                evict(q, now);
                return q.isEmpty();
            }
        });
    }
}
