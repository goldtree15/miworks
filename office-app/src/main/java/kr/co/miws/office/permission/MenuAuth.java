package kr.co.miws.office.permission;

import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * 업무 API 권한 선언: 이 API는 메뉴 {@link #menu()}에 대한 {@link #action()} 권한이 있어야 호출할 수 있다.
 * 서버가 매 요청 역할-메뉴 권한표(tb_cm_role_menu_s)와 모듈 권한(tb_cm_user_module_s)으로 검사한다.
 *
 * <p>모든 API 메서드는 {@link MenuAuth}, {@link LoginOnly}, {@link PublicApi} 중 정확히 하나를 가진다.
 * 메서드에 붙인다(클래스에 붙이지 않는다: 메서드마다 행위가 다르므로).
 */
@Documented
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
public @interface MenuAuth {

    /** 메뉴 코드(tb_cm_menu_m.menu_cd). {@link Menus} 상수를 쓴다. */
    String menu();

    MenuAction action();
}
