package kr.co.miws.office.permission;

import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * 로그인만 하면 누구나 호출할 수 있는 API(본인 정보, 내 메뉴, 선택 상자용 공통코드 등).
 * 다른 사람의 데이터나 업무 데이터를 돌려주는 API에는 쓰지 않는다 → {@link MenuAuth}.
 */
@Documented
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
public @interface LoginOnly {
}
