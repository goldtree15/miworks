package kr.co.miws.homepage.inquiry;

import java.time.Clock;
import java.time.ZoneId;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
@EnableConfigurationProperties(InquiryProperties.class)
public class InquiryConfig {

    /** 시간 기준은 KST(Asia/Seoul). db-naming-rules §2.7 */
    @Bean
    @ConditionalOnMissingBean
    public Clock clock() {
        return Clock.system(ZoneId.of("Asia/Seoul"));
    }
}
