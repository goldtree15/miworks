package kr.co.miws.office.sms;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * 문자 발송 수단은 {@code miworks.sms.provider}로 고른다. 지금은 {@code none}(기본, 발송하지 않음)만 있다.
 * SENS 구현을 붙일 때 {@code provider=sens}일 때만 켜지는 빈을 추가한다.
 */
@Configuration
public class SmsConfig {

    private static final Logger log = LoggerFactory.getLogger(SmsConfig.class);

    @Bean
    @ConditionalOnProperty(prefix = "miworks.sms", name = "provider", havingValue = "none", matchIfMissing = true)
    SmsSender noopSmsSender() {
        log.warn("문자 발송 수단(SENS)이 설정되지 않았습니다. ID·비밀번호 찾기 문자는 실제로 발송되지 않습니다.");
        return new NoopSmsSender();
    }
}
