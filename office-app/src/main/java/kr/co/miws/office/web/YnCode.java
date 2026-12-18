package kr.co.miws.office.web;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;
import jakarta.validation.constraints.Pattern;
import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * 여부 값 검증: null이거나 공통코드 YN_CD 값("Y"/"N")이어야 한다. 필수면 {@code @NotNull}을 같이 붙인다.
 * 오류 코드는 INVALID_CODE.
 */
@Documented
@Constraint(validatedBy = {})
@Pattern(regexp = "[YN]")
@jakarta.validation.ReportAsSingleViolation
@Target({ElementType.FIELD, ElementType.PARAMETER, ElementType.RECORD_COMPONENT})
@Retention(RetentionPolicy.RUNTIME)
public @interface YnCode {

    String message() default "Y 또는 N이어야 합니다.";

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};
}
