package kr.co.miws.office.auth;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import java.util.List;
import kr.co.miws.office.permission.LoginOnly;
import kr.co.miws.office.permission.PublicApi;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.context.SecurityContextHolderStrategy;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.security.web.csrf.CsrfTokenRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 사내(그룹웨어·ERP) 공통 로그인 API. 서버 세션(JSESSIONID) 방식, 유휴 30분 만료(Q-115).
 * 계약: docs/api/office-auth.openapi.yaml
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    public record LoginRequest(String loginId, String password) {}

    public record PasswordChangeRequest(String currentPassword, String newPassword) {}

    private final AuthService authService;
    private final SecurityContextRepository contextRepository;
    private final CsrfTokenRepository csrfTokenRepository;
    private final SecurityContextHolderStrategy holder = SecurityContextHolder.getContextHolderStrategy();

    public AuthController(AuthService authService, SecurityContextRepository contextRepository,
                          CsrfTokenRepository csrfTokenRepository) {
        this.authService = authService;
        this.contextRepository = contextRepository;
        this.csrfTokenRepository = csrfTokenRepository;
    }

    @PublicApi
    @PostMapping("/login")
    public LoginUser login(@RequestBody LoginRequest body, HttpServletRequest req, HttpServletResponse res) {
        LoginUser user = authService.login(body.loginId(), body.password());
        // 세션 고정 공격 방지: 기존 세션이 있으면 ID를 바꾼다.
        if (req.getSession(false) != null) {
            req.changeSessionId();
        }
        storeInSession(user, req, res);
        // 로그인 후 CSRF 토큰을 새로 발급한다.
        CsrfToken token = csrfTokenRepository.generateToken(req);
        csrfTokenRepository.saveToken(token, req, res);
        return user;
    }

    @LoginOnly
    @GetMapping("/me")
    public LoginUser me(@AuthenticationPrincipal LoginUser user) {
        return user;
    }

    /** CSRF 쿠키(XSRF-TOKEN)를 받기 위한 호출. 로그인 전에도 쓸 수 있다. */
    @PublicApi
    @GetMapping("/csrf")
    public ResponseEntity<Void> csrf() {
        return ResponseEntity.noContent().build();
    }

    @LoginOnly
    @PostMapping("/logout")
    public ResponseEntity<Void> logout(@AuthenticationPrincipal LoginUser user,
                                       HttpServletRequest req, HttpServletResponse res) {
        authService.logout(user);
        HttpSession session = req.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        holder.clearContext();
        csrfTokenRepository.saveToken(null, req, res);
        return ResponseEntity.noContent().build();
    }

    @LoginOnly
    @PostMapping("/password")
    public LoginUser changePassword(@AuthenticationPrincipal LoginUser user,
                                    @RequestBody PasswordChangeRequest body,
                                    HttpServletRequest req, HttpServletResponse res) {
        LoginUser updated = authService.changePassword(
                user, body.currentPassword(), body.newPassword());
        req.changeSessionId();
        storeInSession(updated, req, res);
        return updated;
    }

    @LoginOnly
    @PostMapping("/password/keep")
    public LoginUser keepPassword(@AuthenticationPrincipal LoginUser user,
                                  HttpServletRequest req, HttpServletResponse res) {
        LoginUser updated = authService.keepPassword(user);
        storeInSession(updated, req, res);
        return updated;
    }

    private void storeInSession(LoginUser user, HttpServletRequest req, HttpServletResponse res) {
        SecurityContext context = holder.createEmptyContext();
        context.setAuthentication(UsernamePasswordAuthenticationToken.authenticated(
                user, null, authorities(user)));
        holder.setContext(context);
        contextRepository.saveContext(context, req, res);
    }

    /** ROLE_{역할}, MODULE_{모듈}. 업무 API 권한은 @MenuAuth로 검사하고, 이 값은 참고용이다. */
    static List<SimpleGrantedAuthority> authorities(LoginUser user) {
        return java.util.stream.Stream.concat(
                        user.roleCds().stream().map(r -> "ROLE_" + r),
                        user.moduleCds().stream().map(m -> "MODULE_" + m))
                .map(SimpleGrantedAuthority::new)
                .toList();
    }
}
