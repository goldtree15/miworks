package kr.co.miws.office.permission;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.TreeSet;
import java.util.stream.Stream;
import kr.co.miws.office.ApiTestSupport;
import kr.co.miws.office.auth.SecurityConfig;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.mvc.method.annotation.RequestMappingHandlerMapping;

/** 모든 /api 메서드가 권한 선언(@MenuAuth·@LoginOnly·@PublicApi) 중 정확히 하나를 갖는지 확인한다. */
class ApiPermissionDeclarationTest extends ApiTestSupport {

    @Autowired
    @Qualifier("requestMappingHandlerMapping")
    RequestMappingHandlerMapping mapping;

    @Test
    void 모든_API는_권한_선언이_정확히_하나() {
        List<String> violations = new ArrayList<>();
        Set<String> publicPaths = new TreeSet<>();
        mapping.getHandlerMethods().forEach((info, method) -> {
            Set<String> paths = info.getPatternValues();
            if (paths.stream().noneMatch(p -> p.startsWith("/api/"))) {
                return;
            }
            long count = Stream.of(MenuAuth.class, LoginOnly.class, PublicApi.class)
                    .filter(method::hasMethodAnnotation).count();
            if (count != 1) {
                violations.add(describe(method) + " 선언 " + count + "개");
            }
            if (method.hasMethodAnnotation(PublicApi.class)) {
                paths.stream().filter(p -> p.startsWith("/api/")).forEach(publicPaths::add);
            }
        });
        assertThat(violations).isEmpty();
        assertThat(publicPaths).containsExactlyInAnyOrder(SecurityConfig.PUBLIC_API);
    }

    private static String describe(HandlerMethod m) {
        return m.getBeanType().getSimpleName() + "#" + m.getMethod().getName();
    }
}
