package kr.co.miws.office;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.Cookie;
import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.testcontainers.containers.PostgreSQLContainer;

/**
 * API 통합 테스트 공통: Testcontainers PostgreSQL 하나를 테스트 클래스들이 같이 쓴다(Flyway table → data 적용).
 * 업무 API 테스트는 이 클래스를 상속하고 {@link #loginAs(String)}로 세션·CSRF를 얻는다.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
public abstract class ApiTestSupport {

    @ServiceConnection
    protected static final PostgreSQLContainer<?> POSTGRES = new PostgreSQLContainer<>("postgres:16-alpine");

    static {
        POSTGRES.start();
    }

    /** 테스트 전용 값(실제 비밀번호 아님). */
    protected static final String PW = "Test#Pass01";

    @Autowired protected MockMvc mvc;
    @Autowired protected ObjectMapper om;
    @Autowired protected JdbcTemplate jdbc;
    @Autowired protected PasswordEncoder encoder;

    /** 시드 사용자 비밀번호를 테스트 값으로 맞추고 첫 로그인 변경을 끈다. */
    protected void resetSeedUsers() {
        jdbc.update("""
                UPDATE tb_cm_user_m SET password_hash = ?, prev_password_hash = NULL,
                       pw_init_yn = 'N', pw_chg_dt = CURRENT_TIMESTAMP, login_fail_cnt = 0,
                       lock_yn = 'N', lock_dt = NULL, use_yn = 'Y'
                """, encoder.encode(PW));
    }

    protected Session loginAs(String loginId) throws Exception {
        MvcResult r = mvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(om.writeValueAsString(Map.of("loginId", loginId, "password", PW))))
                .andExpect(status().isOk()).andReturn();
        return new Session((MockHttpSession) r.getRequest().getSession(false),
                r.getResponse().getCookie("XSRF-TOKEN"));
    }

    protected String json(Object body) throws Exception {
        return om.writeValueAsString(body);
    }

    /** 로그인 세션 + (상태 변경 요청이면) CSRF 쿠키·헤더. */
    public record Session(MockHttpSession http, Cookie csrf) {

        public MockHttpServletRequestBuilder apply(MockHttpServletRequestBuilder b) {
            return b.session(http).cookie(csrf).header("X-XSRF-TOKEN", csrf.getValue());
        }
    }
}
