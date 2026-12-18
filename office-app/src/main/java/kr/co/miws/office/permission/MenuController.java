package kr.co.miws.office.permission;

import kr.co.miws.common.api.ListResponse;
import kr.co.miws.office.auth.LoginUser;
import kr.co.miws.office.permission.MenuPermissionService.MenuPermission;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/** 내 메뉴와 CRUD 권한. 화면은 이 값으로 메뉴·버튼을 그리고, 최종 검사는 서버(@MenuAuth)가 한다. */
@RestController
public class MenuController {

    private final MenuPermissionService permissions;

    public MenuController(MenuPermissionService permissions) {
        this.permissions = permissions;
    }

    @LoginOnly
    @GetMapping("/api/auth/menus")
    public ListResponse<MenuPermission> myMenus(@AuthenticationPrincipal LoginUser user) {
        return ListResponse.of(permissions.readableMenus(user.loginId()));
    }
}
