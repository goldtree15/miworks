package kr.co.miws.office.web;

import jakarta.servlet.http.HttpServletRequest;
import kr.co.miws.common.audit.AuditContext;
import kr.co.miws.office.auth.LoginUser;
import kr.co.miws.office.permission.MenuAuthInterceptor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

/**
 * 감사 로그·등록자 기록에 쓰는 현재 요청 정보. IP는 접속 IP(remoteAddr)다.
 * 네이버 클라우드 로드밸런서 뒤에서는 X-Forwarded-For 처리가 필요하다(미확정, D-AUTH-14).
 */
@Component
public class RequestAuditContext implements AuditContext {

    @Override
    public String loginId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return auth != null && auth.getPrincipal() instanceof LoginUser user ? user.loginId() : null;
    }

    @Override
    public String ip() {
        HttpServletRequest req = request();
        return req == null ? null : req.getRemoteAddr();
    }

    @Override
    public String userAgent() {
        HttpServletRequest req = request();
        return req == null ? null : req.getHeader("User-Agent");
    }

    @Override
    public String requestUri() {
        HttpServletRequest req = request();
        return req == null ? null : req.getRequestURI();
    }

    @Override
    public String menuCd() {
        HttpServletRequest req = request();
        return req == null ? null : (String) req.getAttribute(MenuAuthInterceptor.MENU_CD_ATTR);
    }

    private static HttpServletRequest request() {
        return RequestContextHolder.getRequestAttributes() instanceof ServletRequestAttributes attrs
                ? attrs.getRequest() : null;
    }
}
