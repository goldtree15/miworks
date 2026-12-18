package kr.co.miws.common.config;

import java.util.TimeZone;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.env.EnvironmentPostProcessor;
import org.springframework.core.env.ConfigurableEnvironment;

/**
 * JVM 기본 timezone을 Asia/Seoul로 고정한다(db-naming-rules §2.7 b). 서버 OS·컨테이너가 UTC여도 같게 동작한다.
 *
 * <p>Hibernate는 LocalDateTime을 JVM 기본 timezone으로 Timestamp를 만든 뒤 {@code hibernate.jdbc.time_zone}
 * (Asia/Seoul) 기준으로 DB에 쓴다. 둘이 다르면 저장 시각이 어긋난다(UTC JVM이면 +9시간).
 * 앱 시작(테스트 포함) 때 가장 먼저 실행되도록 EnvironmentPostProcessor로 둔다(배포 설정에 의존하지 않음).
 */
public class KstTimeZoneEnvironmentPostProcessor implements EnvironmentPostProcessor {

    public static final String ZONE = "Asia/Seoul";

    @Override
    public void postProcessEnvironment(ConfigurableEnvironment environment, SpringApplication application) {
        TimeZone.setDefault(TimeZone.getTimeZone(ZONE));
    }
}
