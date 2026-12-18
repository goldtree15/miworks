package kr.co.miws.office.auth;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.Set;
import kr.co.miws.common.api.ErrorCode;
import kr.co.miws.office.web.JsonErrorWriter;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * 첫 로그인 비밀번호 변경 강제(확정 2026-12-12): 변경 전에는 아래 API만 허용하고 나머지 /api는 403.
 * 90일 변경 알람(passwordExpired)은 막지 않는다.
 */
public class PasswordChangeRequiredFilter extends OncePerRequestFilter {

    private static final Set<String> ALLOWED = Set.of(
            "/api/auth/me", "/api/auth/password", "/api/auth/logout", "/api/auth/csrf");

    private final JsonErrorWriter errors;

    public PasswordChangeRequiredFilter(JsonErrorWriter errors) {
        this.errors = errors;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof LoginUser user
                && user.passwordChangeRequired()
                && req.getRequestURI().startsWith("/api/")
                && !ALLOWED.contains(req.getRequestURI())) {
            errors.write(res, ErrorCode.PASSWORD_CHANGE_REQUIRED);
            return;
        }
        chain.doFilter(req, res);
    }
}
