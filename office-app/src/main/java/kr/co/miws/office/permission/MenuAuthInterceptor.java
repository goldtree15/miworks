package kr.co.miws.office.permission;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import kr.co.miws.common.api.ApiException;
import kr.co.miws.common.api.ErrorCode;
import kr.co.miws.office.auth.LoginUser;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;

/**
 * API 권한 선언을 읽어 서버에서 검사한다(/api/** 전체).
 * 선언이 없는 API는 403으로 막는다(빠뜨려도 열리지 않게). 거부 응답은 ACCESS_DENIED.
 */
@Component
public class MenuAuthInterceptor implements HandlerInterceptor {

    /** 이 요청의 메뉴 코드(감사 로그 menu_cd). */
    public static final String MENU_CD_ATTR = MenuAuthInterceptor.class.getName() + ".menuCd";

    private static final Logger log = LoggerFactory.getLogger(MenuAuthInterceptor.class);

    private final MenuPermissionService permissions;

    public MenuAuthInterceptor(MenuPermissionService permissions) {
        this.permissions = permissions;
    }

    @Override
    public boolean preHandle(HttpServletRequest req, HttpServletResponse res, Object handler) {
        if (!(handler instanceof HandlerMethod method)) {
            return true; // 정적 리소스·없는 경로(404)
        }
        if (method.hasMethodAnnotation(PublicApi.class)) {
            return true;
        }
        if (method.hasMethodAnnotation(LoginOnly.class)) {
            currentUser();
            return true;
        }
        MenuAuth auth = method.getMethodAnnotation(MenuAuth.class);
        if (auth == null) {
            log.warn("권한 선언이 없는 API 호출을 막음: {}", method.getShortLogMessage());
            throw new ApiException(ErrorCode.ACCESS_DENIED);
        }
        LoginUser user = currentUser();
        if (!permissions.allows(user.loginId(), auth.menu(), auth.action())) {
            throw new ApiException(ErrorCode.ACCESS_DENIED);
        }
        req.setAttribute(MENU_CD_ATTR, auth.menu());
        return true;
    }

    private static LoginUser currentUser() {
        Authentication a = SecurityContextHolder.getContext().getAuthentication();
        if (a != null && a.getPrincipal() instanceof LoginUser user) {
            return user;
        }
        throw new ApiException(ErrorCode.UNAUTHENTICATED);
    }
}
