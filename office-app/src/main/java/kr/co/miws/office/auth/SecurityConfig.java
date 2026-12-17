package kr.co.miws.office.auth;

import jakarta.servlet.http.HttpServletResponse;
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
 * 역할·모듈 권한은 업무 API에서 ROLE_/MODULE_ 권한으로 서버 검사한다(프론트 메뉴 숨김에 의존하지 않음).
 */
@Configuration
@EnableConfigurationProperties(AuthProperties.class)
public class SecurityConfig {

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
                        .requestMatchers("/api/health", "/health", "/actuator/health/**", "/actuator/info").permitAll()
                        .requestMatchers("/api/auth/login", "/api/auth/csrf").permitAll()
                        .requestMatchers("/api/**").authenticated()
                        .anyRequest().permitAll())
                .exceptionHandling(eh -> eh
                        .authenticationEntryPoint((req, res, ex) -> errors.write(res,
                                HttpServletResponse.SC_UNAUTHORIZED, ApiError.UNAUTHENTICATED, "로그인이 필요합니다."))
                        .accessDeniedHandler((req, res, ex) -> {
                            if (ex instanceof CsrfException) {
                                errors.write(res, HttpServletResponse.SC_FORBIDDEN, ApiError.CSRF_INVALID,
                                        "보안 토큰이 없거나 만료되었습니다. 새로고침 후 다시 시도해 주세요.");
                            } else {
                                errors.write(res, HttpServletResponse.SC_FORBIDDEN, ApiError.ACCESS_DENIED,
                                        "권한이 없습니다.");
                            }
                        }))
                .addFilterBefore(new PasswordChangeRequiredFilter(errors), AuthorizationFilter.class);
        return http.build();
    }
}
