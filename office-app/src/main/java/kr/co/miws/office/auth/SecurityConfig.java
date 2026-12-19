package kr.co.miws.office.auth;

import kr.co.miws.common.api.ErrorCode;
import kr.co.miws.office.web.JsonErrorWriter;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.access.intercept.AuthorizationFilter;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfException;
import org.springframework.security.web.csrf.CsrfTokenRepository;

/**
 * 세션 기반 인증. /api/** 는 로그인 필요(헬스·로그인·CSRF 발급 제외).
 * 로그인 이후 업무 권한은 API마다 선언한 메뉴 권한(@MenuAuth)으로 서버가 검사한다(MenuAuthInterceptor).
 * permitAll 경로는 @PublicApi 메서드와 같아야 한다.
 */
@Configuration
@EnableConfigurationProperties(AuthProperties.class)
public class SecurityConfig {

    /** 로그인 없이 부르는 /api 경로. 해당 컨트롤러 메서드에는 @PublicApi를 붙인다. */
    public static final String[] PUBLIC_API = {"/api/health", "/api/auth/login", "/api/auth/csrf",
            "/api/auth/password/reset", "/api/auth/login-id/find"};

    @Bean
    PasswordEncoder passwordEncoder() {
        // 새 해시는 {bcrypt}. 저장 형식에 알고리즘 접두어가 있어 나중에 argon2 등으로 바꿀 수 있다.
        return PasswordEncoderFactories.createDelegatingPasswordEncoder();
    }

    @Bean
    SecurityContextRepository securityContextRepository() {
        return new HttpSessionSecurityContextRepository();
    }

    @Bean
    CsrfTokenRepository csrfTokenRepository() {
        CookieCsrfTokenRepository repo = CookieCsrfTokenRepository.withHttpOnlyFalse();
        repo.setCookieCustomizer(c -> c.sameSite("Lax"));
        return repo;
    }

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http, SecurityContextRepository contextRepository,
                                            CsrfTokenRepository csrfTokenRepository,
                                            JsonErrorWriter errors) throws Exception {
        http
                .securityContext(sc -> sc.securityContextRepository(contextRepository))
                .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED))
                .csrf(csrf -> csrf
                        .csrfTokenRepository(csrfTokenRepository)
                        .csrfTokenRequestHandler(new SpaCsrfTokenRequestHandler())
                        // 로그인은 세션이 없는 상태에서 호출하고 JSON 본문만 받으므로(교차 사이트 폼 전송 불가) 제외한다.
                        .ignoringRequestMatchers("/api/auth/login"))
                .formLogin(AbstractHttpConfigurer::disable)
                .httpBasic(AbstractHttpConfigurer::disable)
                .logout(AbstractHttpConfigurer::disable)
                .requestCache(AbstractHttpConfigurer::disable)
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(PUBLIC_API).permitAll()
                        .requestMatchers("/health", "/actuator/health/**", "/actuator/info").permitAll()
                        .requestMatchers("/api/**").authenticated()
                        .anyRequest().permitAll())
                .exceptionHandling(eh -> eh
                        .authenticationEntryPoint((req, res, ex) -> errors.write(res, ErrorCode.UNAUTHENTICATED))
                        .accessDeniedHandler((req, res, ex) -> errors.write(res,
                                ex instanceof CsrfException ? ErrorCode.CSRF_INVALID : ErrorCode.ACCESS_DENIED)))
                .addFilterBefore(new PasswordChangeRequiredFilter(errors), AuthorizationFilter.class);
        return http.build();
    }
}
