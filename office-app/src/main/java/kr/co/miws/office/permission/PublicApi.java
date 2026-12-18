package kr.co.miws.office.permission;

import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * 로그인 없이 호출하는 API(헬스, 로그인, CSRF 발급). SecurityConfig의 permitAll 목록과 같아야 한다
 * (ApiPermissionDeclarationTest가 확인).
 */
@Documented
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
public @interface PublicApi {
}
