package kr.co.miws.office.auth;

import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * @param maxLoginFailures      연속 실패 잠금 기준(Q-115: 5회)
 * @param passwordChangeInterval 비밀번호 변경 알람 주기(Q-115: 90일)
 * @param devInitPassword       local 프로필 전용. 시드의 자리표시 해시를 이 값으로 바꾼다(환경 변수로만 지정)
 */
@ConfigurationProperties(prefix = "miworks.auth")
public record AuthProperties(
        Integer maxLoginFailures,
        Duration passwordChangeInterval,
        String devInitPassword) {

    public AuthProperties {
        if (maxLoginFailures == null) {
            maxLoginFailures = 5;
        }
        if (passwordChangeInterval == null) {
            passwordChangeInterval = Duration.ofDays(90);
        }
    }
}
