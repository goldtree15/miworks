package kr.co.miws.office.auth;

import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * @param maxLoginFailures      연속 실패 잠금 기준(Q-115: 5회)
 * @param passwordChangeInterval 비밀번호 변경 알람 주기(Q-115: 90일)
 * @param devInitPassword       local 프로필 전용. 시드의 자리표시 해시를 이 값으로 바꾼다(환경 변수로만 지정)
 * @param tempPasswordValidity  비밀번호 찾기 임시 비밀번호 유효 시간(2026-12-19 결정: 30분). 임시 비밀번호로 로그인하면
 *                              변경 화면용으로 이 시간만큼 다시 늘린다
 * @param accountFindDailyLimit 같은 사용자에게 하루(KST)에 보내는 찾기 문자 상한(2026-12-19 결정: 5회). ID·비밀번호 각각
 */
@ConfigurationProperties(prefix = "miworks.auth")
public record AuthProperties(
        Integer maxLoginFailures,
        Duration passwordChangeInterval,
        String devInitPassword,
        Duration tempPasswordValidity,
        Integer accountFindDailyLimit) {

    public AuthProperties {
        if (maxLoginFailures == null) {
            maxLoginFailures = 5;
        }
        if (passwordChangeInterval == null) {
            passwordChangeInterval = Duration.ofDays(90);
        }
        if (tempPasswordValidity == null) {
            tempPasswordValidity = Duration.ofMinutes(30);
        }
        if (accountFindDailyLimit == null) {
            accountFindDailyLimit = 5;
        }
    }
}
