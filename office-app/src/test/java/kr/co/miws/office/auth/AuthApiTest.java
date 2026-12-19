package kr.co.miws.office.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.Cookie;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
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
import org.springframework.test.web.servlet.ResultActions;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Testcontainers
class AuthApiTest {

    @Container
    @ServiceConnection
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16-alpine");

    /** 테스트 전용 값(실제 비밀번호 아님). */
    static final String PW = "Test#Pass01";
    static final String NEW_PW = "Next#Pass02";

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper om;
    @Autowired JdbcTemplate jdbc;
    @Autowired PasswordEncoder encoder;

    @BeforeEach
    void resetUsers() {
        jdbc.update("""
                UPDATE tb_cm_user_m SET password_hash = ?, prev_password_hash = NULL,
                       pw_init_yn = 'N', pw_chg_dt = CURRENT_TIMESTAMP, login_fail_cnt = 0,
                       lock_yn = 'N', lock_dt = NULL, use_yn = 'Y'
                """, encoder.encode(PW));
        jdbc.update("DELETE FROM tb_cm_audit_h");
    }

    private ResultActions login(String id, String pw) throws Exception {
        return mvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(om.writeValueAsString(Map.of("loginId", id, "password", pw))));
    }

    /** 로그인 후 세션과 CSRF 쿠키를 돌려준다. */
    private Session loginOk(String id) throws Exception {
        MvcResult r = login(id, PW).andExpect(status().isOk()).andReturn();
        return new Session((MockHttpSession) r.getRequest().getSession(false),
                r.getResponse().getCookie("XSRF-TOKEN"));
    }

    record Session(MockHttpSession http, Cookie csrf) {}

    private int auditCount(String action, String result) {
        return jdbc.queryForObject(
                "SELECT COUNT(*) FROM tb_cm_audit_h WHERE action_cd = ? AND result_cd = ?",
                Integer.class, action, result);
    }

    @Test
    void 로그인_성공시_사용자정보와_역할_모듈을_돌려주고_세션이_생긴다() throws Exception {
        login("admin", PW)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.loginId").value("admin"))
                .andExpect(jsonPath("$.roleCds[0]").value("ADMIN"))
                .andExpect(jsonPath("$.moduleCds").value(org.hamcrest.Matchers.containsInAnyOrder("CM", "ERP", "GW")))
                .andExpect(jsonPath("$.pwInitYn").value("N"))
                .andExpect(jsonPath("$.passwordHash").doesNotExist());
        assertThat(auditCount("LOGIN", "SUCCESS")).isEqualTo(1);
        assertThat(jdbc.queryForObject(
                "SELECT last_login_dt IS NOT NULL FROM tb_cm_user_m WHERE login_id='admin'", Boolean.class))
                .isTrue();
    }

    @Test
    void 세션으로_me를_조회하고_세션이_없으면_401() throws Exception {
        Session s = loginOk("emp01");
        mvc.perform(get("/api/auth/me").session(s.http()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.loginId").value("emp01"))
                .andExpect(jsonPath("$.moduleCds[0]").value("GW"));
        mvc.perform(get("/api/auth/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHENTICATED"));
    }

    @Test
    void 비밀번호가_틀리면_401과_남은횟수_5회째_잠금_423() throws Exception {
        for (int i = 1; i <= 4; i++) {
            login("emp01", "Wrong#999")
                    .andExpect(status().isUnauthorized())
                    .andExpect(jsonPath("$.code").value("INVALID_CREDENTIALS"))
                    .andExpect(jsonPath("$.message").value(org.hamcrest.Matchers.containsString("남은 시도 " + (5 - i) + "회")))
                    .andExpect(jsonPath("$.fieldErrors").isArray());
        }
        login("emp01", "Wrong#999")
                .andExpect(status().isLocked())
                .andExpect(jsonPath("$.code").value("ACCOUNT_LOCKED"));
        // 잠긴 뒤에는 맞는 비밀번호도 거부
        login("emp01", PW).andExpect(status().isLocked());
        assertThat(jdbc.queryForObject(
                "SELECT lock_yn FROM tb_cm_user_m WHERE login_id='emp01'", String.class)).isEqualTo("Y");
        assertThat(auditCount("ACCT_LOCK", "SUCCESS")).isEqualTo(1);
        assertThat(auditCount("LOGIN_FAIL", "FAIL")).isEqualTo(6);
    }

    @Test
    void 성공하면_실패횟수가_초기화된다() throws Exception {
        login("emp01", "Wrong#999").andExpect(status().isUnauthorized());
        login("emp01", PW).andExpect(status().isOk());
        assertThat(jdbc.queryForObject(
                "SELECT login_fail_cnt FROM tb_cm_user_m WHERE login_id='emp01'", Integer.class)).isZero();
    }

    @Test
    void 없는_ID는_같은_401이고_감사로그에_입력값을_남기지_않는다() throws Exception {
        login("nobody", PW)
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("INVALID_CREDENTIALS"))
                .andExpect(jsonPath("$.message").value(AuthService.BAD_CREDENTIALS_MESSAGE));
        assertThat(jdbc.queryForObject(
                "SELECT COUNT(*) FROM tb_cm_audit_h WHERE login_id IS NULL AND reg_id = 'ANONYMOUS' AND action_desc = 'UNKNOWN_ID'",
                Integer.class)).isEqualTo(1);
    }

    @Test
    void 사용중지_계정은_비밀번호가_맞으면_403_틀리면_401() throws Exception {
        jdbc.update("UPDATE tb_cm_user_m SET use_yn='N' WHERE login_id='emp02'");
        login("emp02", PW).andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("ACCOUNT_DISABLED"));
        login("emp02", "Wrong#999").andExpect(status().isUnauthorized());
        assertThat(jdbc.queryForObject(
                "SELECT login_fail_cnt FROM tb_cm_user_m WHERE login_id='emp02'", Integer.class)).isZero();
    }

    @Test
    void 시드_자리표시_해시는_로그인되지_않는다() throws Exception {
        jdbc.update("UPDATE tb_cm_user_m SET password_hash='{REPLACE_WITH_ARGON2ID_OR_BCRYPT_HASH}' WHERE login_id='lead01'");
        login("lead01", "{REPLACE_WITH_ARGON2ID_OR_BCRYPT_HASH}").andExpect(status().isUnauthorized());
    }

    @Test
    void 빈_입력은_400() throws Exception {
        login("", "").andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"));
    }

    @Test
    void 첫로그인이면_비밀번호_변경전_다른_API를_막고_변경후_허용한다() throws Exception {
        jdbc.update("UPDATE tb_cm_user_m SET pw_init_yn='Y', pw_chg_dt=NULL WHERE login_id='emp01'");
        Session s = loginOk("emp01");
        mvc.perform(get("/api/auth/me").session(s.http()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.pwInitYn").value("Y"));
        mvc.perform(get("/api/some-business").session(s.http()))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("PASSWORD_CHANGE_REQUIRED"));
        // 첫 로그인은 "유지"로 건너뛸 수 없다
        mvc.perform(post("/api/auth/password/keep").session(s.http()).cookie(s.csrf())
                        .header("X-XSRF-TOKEN", s.csrf().getValue()))
                .andExpect(status().isForbidden());

        changePassword(s, PW, NEW_PW)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.pwInitYn").value("N"));
        mvc.perform(get("/api/some-business").session(s.http()))
                .andExpect(status().isNotFound());
        assertThat(jdbc.queryForObject(
                "SELECT pw_init_yn FROM tb_cm_user_m WHERE login_id='emp01'", String.class)).isEqualTo("N");
        assertThat(auditCount("PW_CHANGE", "SUCCESS")).isEqualTo(1);
        // 새 비밀번호로 로그인
        login("emp01", NEW_PW).andExpect(status().isOk());
    }

    private ResultActions changePassword(Session s, String current, String next) throws Exception {
        return mvc.perform(post("/api/auth/password").session(s.http()).cookie(s.csrf())
                .header("X-XSRF-TOKEN", s.csrf().getValue())
                .contentType(MediaType.APPLICATION_JSON)
                .content(om.writeValueAsString(Map.of("currentPassword", current, "newPassword", next))));
    }

    @Test
    void 비밀번호_변경_규칙() throws Exception {
        Session s = loginOk("emp01");
        changePassword(s, "Wrong#999", NEW_PW).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("CURRENT_PASSWORD_MISMATCH"));
        for (String bad : List.of("short1!", "NoDigits!!", "nospecial123", "12345678!", "한글비번abc1!", "has space1!")) {
            changePassword(s, PW, bad).andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.code").value("PASSWORD_POLICY"));
        }
        changePassword(s, PW, PW).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("PASSWORD_REUSED"));
        changePassword(s, PW, NEW_PW).andExpect(status().isOk());
        // 직전 비밀번호로 되돌리기 금지
        changePassword(s, NEW_PW, PW).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("PASSWORD_REUSED"));
    }

    @Test
    void 상태변경_API는_CSRF_토큰이_없으면_403() throws Exception {
        Session s = loginOk("emp01");
        mvc.perform(post("/api/auth/password").session(s.http())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(om.writeValueAsString(Map.of("currentPassword", PW, "newPassword", NEW_PW))))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("CSRF_INVALID"));
    }

    @Test
    void 비밀번호_90일_경과면_passwordExpired_유지하면_갱신() throws Exception {
        jdbc.update("UPDATE tb_cm_user_m SET pw_chg_dt = CURRENT_TIMESTAMP - INTERVAL '91 days' WHERE login_id='emp01'");
        MvcResult r = login("emp01", PW).andExpect(status().isOk())
                .andExpect(jsonPath("$.pwExpiredYn").value("Y")).andReturn();
        Session s = new Session((MockHttpSession) r.getRequest().getSession(false),
                r.getResponse().getCookie("XSRF-TOKEN"));
        // 알람만 하고 업무 API는 막지 않는다
        mvc.perform(get("/api/some-business").session(s.http())).andExpect(status().isNotFound());
        mvc.perform(post("/api/auth/password/keep").session(s.http()).cookie(s.csrf())
                        .header("X-XSRF-TOKEN", s.csrf().getValue()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.pwExpiredYn").value("N"));
        assertThat(auditCount("PW_KEEP", "SUCCESS")).isEqualTo(1);
        login("emp01", PW).andExpect(jsonPath("$.pwExpiredYn").value("N"));
    }

    @Test
    void 로그아웃하면_세션이_끝난다() throws Exception {
        Session s = loginOk("emp01");
        mvc.perform(post("/api/auth/logout").session(s.http()).cookie(s.csrf())
                        .header("X-XSRF-TOKEN", s.csrf().getValue()))
                .andExpect(status().isNoContent());
        assertThat(s.http().isInvalid()).isTrue();
        assertThat(auditCount("LOGOUT", "SUCCESS")).isEqualTo(1);
    }

    @Test
    void 헬스체크는_로그인없이_열린다() throws Exception {
        mvc.perform(get("/api/health")).andExpect(status().isOk());
    }
}
