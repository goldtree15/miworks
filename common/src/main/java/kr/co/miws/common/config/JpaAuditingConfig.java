package kr.co.miws.common.config;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.Optional;
import kr.co.miws.common.audit.AuditContext;
import kr.co.miws.common.audit.AuditLogger;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.auditing.DateTimeProvider;
import org.springframework.data.domain.AuditorAware;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

/**
 * BaseEntity의 reg_id/upd_id(현재 로그인 사용자)와 reg_dt/upd_dt(KST 벽시계 시각)를 채운다.
 * 로그인 사용자를 알 수 없으면 {@link AuditLogger#ANONYMOUS}.
 */
@Configuration
@EnableJpaAuditing(auditorAwareRef = "miworksAuditorAware", dateTimeProviderRef = "kstDateTimeProvider")
public class JpaAuditingConfig {

    private static final ZoneId KST = ZoneId.of("Asia/Seoul");

    @Bean
    AuditorAware<String> miworksAuditorAware(ObjectProvider<AuditContext> context) {
        return () -> {
            AuditContext ctx = context.getIfAvailable();
            String id = ctx == null ? null : ctx.loginId();
            return Optional.of(id == null ? AuditLogger.ANONYMOUS : id);
        };
    }

    @Bean
    DateTimeProvider kstDateTimeProvider() {
        return () -> Optional.of(LocalDateTime.now(KST));
    }
}
