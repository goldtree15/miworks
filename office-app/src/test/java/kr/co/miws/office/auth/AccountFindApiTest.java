package kr.co.miws.office.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.reset;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import jakarta.servlet.http.Cookie;
import java.util.HashMap;
import java.util.Map;
import java.util.regex.Matcher;
import kr.co.miws.office.ApiTestSupport;
import kr.co.miws.office.sms.SmsSendException;
import kr.co.miws.office.sms.SmsSender;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.ResultActions;

class AccountFindApiTest extends ApiTestSupport {

    /** 테스트 전용 번호(실제 번호 아님). */
    static final String TEL = "01000000001";
    static final String NEW_PW = "Next#Pass02";

    @MockitoBean SmsSender sms;

    @BeforeEach
    void setUp() {
        resetSeedUsers();
        jdbc.update("UPDATE tb_cm_user_m SET emp_no = NULL, mobile_tel = NULL,"
                + " temp_password_hash = NULL, temp_password_expire_dt = NULL");
        jdbc.update("UPDATE tb_cm_user_m SET emp_no = 'E26001', mobile_tel = ? WHERE login_id = 'emp01'", TEL);
        jdbc.update("DELETE FROM tb_cm_audit_h");
        reset(sms);
    }

    // ---- 공통 도우미 ----

    /** 로그인 전 CSRF 쿠키를 받아 POST한다. */
    private ResultActions anonymousPost(String uri, Map<String, ?> body) throws Exception {
        MvcResult r = mvc.perform(get("/api/auth/csrf")).andReturn();
        Cookie csrf = r.getResponse().getCookie("XSRF-TOKEN");
        return mvc.perform(post(uri).cookie(csrf).header("X-XSRF-TOKEN", csrf.getValue())
                .contentType(MediaType.APPLICATION_JSON).content(json(body)));
    }

    private ResultActions requestReset(String loginId) throws Exception {
        return anonymousPost("/api/auth/password/reset", Map.of("loginId", loginId));
    }

    private ResultActions findId(String userNm, String empNo, String mobileTel) throws Exception {
        Map<String, String> body = new HashMap<>();
        body.put("userNm", userNm);
        body.put("empNo", empNo);
        body.put("mobileTel", mobileTel);
        return anonymousPost("/api/auth/login-id/find", body);
    }

    private ResultActions login(String id, String pw) throws Exception {
        return mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content(json(Map.of("loginId", id, "password", pw))));
    }

    /** 발송된 문자에서 임시 비밀번호를 꺼낸다. */
    private String sentTempPassword() {
        ArgumentCaptor<String> text = ArgumentCaptor.forClass(String.class);
        verify(sms).send(eq(TEL), text.capture());
        Matcher m = java.util.regex.Pattern.compile("임시 비밀번호: (\\S+) ").matcher(text.getValue());
        assertThat(m.find()).isTrue();
        return m.group(1);
    }

    private int audit(String action, String result, String desc) {
        return jdbc.queryForObject("""
                SELECT COUNT(*) FROM tb_cm_audit_h
                 WHERE action_cd = ? AND result_cd = ? AND COALESCE(action_desc, '') = ?
                """, Integer.class, action, result, desc == null ? "" : desc);
    }

    private String col(String col, String loginId) {
        return jdbc.queryForObject("SELECT " + col + "::text FROM tb_cm_user_m WHERE login_id = ?",
                String.class, loginId);
    }

    // ---- 비밀번호 찾기 ----

    @Test
    void 비밀번호찾기는_등록휴대전화로_임시비밀번호를_보내고_기존비밀번호는_그대로다() throws Exception {
        String before = col("password_hash", "emp01");
        requestReset("emp01").andExpect(status().isNoContent());

        String temp = sentTempPassword();
        assertThat(PasswordPolicy.satisfies(temp)).isTrue();
        assertThat(col("password_hash", "emp01")).isEqualTo(before);
        assertThat(col("temp_password_hash", "emp01")).startsWith("{bcrypt}").doesNotContain(temp);
        assertThat(audit("PW_RESET", "SUCCESS", null)).isEqualTo(1);
        // 감사 로그·사용자 테이블 어디에도 번호·임시 비밀번호 평문이 없다
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM tb_cm_audit_h WHERE action_desc LIKE ? OR action_desc LIKE ?",
                Integer.class, "%" + TEL + "%", "%" + temp + "%")).isZero();
        // 기존 비밀번호로도 아직 로그인된다(남의 요청으로 본인이 막히지 않음)
        login("emp01", PW).andExpect(status().isOk());
        // 기존 비밀번호로 로그인하면 임시 비밀번호는 지워진다
        assertThat(col("temp_password_hash", "emp01")).isNull();
    }

    @Test
    void 임시비밀번호로_로그인하면_변경이_강제되고_임시비밀번호를_현재비밀번호로_바꾼다() throws Exception {
        requestReset("emp01").andExpect(status().isNoContent());
        String temp = sentTempPassword();
        String oldHash = col("password_hash", "emp01");

        MvcResult r = login("emp01", temp)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.pwInitYn").value("Y"))
                .andReturn();
        assertThat(audit("LOGIN", "SUCCESS", "TEMP_PASSWORD")).isEqualTo(1);
        Session s = new Session((MockHttpSession) r.getRequest().getSession(false),
                r.getResponse().getCookie("XSRF-TOKEN"));
        // 변경 전에는 다른 API가 막힌다
        mvc.perform(get("/api/auth/menus").session(s.http()))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("PASSWORD_CHANGE_REQUIRED"));
        // 임시 비밀번호를 새 비밀번호로 쓸 수 없다
        mvc.perform(s.apply(post("/api/auth/password")).contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("currentPassword", temp, "newPassword", temp))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("PASSWORD_REUSED"));
        // 기존 비밀번호도 재사용 금지
        mvc.perform(s.apply(post("/api/auth/password")).contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("currentPassword", temp, "newPassword", PW))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("PASSWORD_REUSED"));
        mvc.perform(s.apply(post("/api/auth/password")).contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("currentPassword", temp, "newPassword", NEW_PW))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.pwInitYn").value("N"));

        assertThat(col("temp_password_hash", "emp01")).isNull();
        assertThat(col("prev_password_hash", "emp01")).isEqualTo(oldHash);
        login("emp01", temp).andExpect(status().isUnauthorized());
        login("emp01", NEW_PW).andExpect(status().isOk());
    }

    @Test
    void 잠긴계정은_임시비밀번호로만_풀린다() throws Exception {
        for (int i = 0; i < 5; i++) {
            login("emp01", "Wrong#999");
        }
        assertThat(col("lock_yn", "emp01")).isEqualTo("Y");
        requestReset("emp01").andExpect(status().isNoContent());
        String temp = sentTempPassword();

        login("emp01", PW).andExpect(status().isLocked());
        login("emp01", temp).andExpect(status().isOk()).andExpect(jsonPath("$.pwInitYn").value("Y"));
        assertThat(col("lock_yn", "emp01")).isEqualTo("N");
        assertThat(col("login_fail_cnt", "emp01")).isEqualTo("0");
    }

    @Test
    void 만료된_임시비밀번호로는_로그인되지_않는다() throws Exception {
        requestReset("emp01").andExpect(status().isNoContent());
        String temp = sentTempPassword();
        jdbc.update("UPDATE tb_cm_user_m SET temp_password_expire_dt = CURRENT_TIMESTAMP - INTERVAL '1 minute'"
                + " WHERE login_id = 'emp01'");
        login("emp01", temp).andExpect(status().isUnauthorized());
    }

    @Test
    void 없는ID_휴대전화없음_사용중지는_같은_204이고_문자를_보내지_않는다() throws Exception {
        jdbc.update("UPDATE tb_cm_user_m SET use_yn = 'N', mobile_tel = ? WHERE login_id = 'emp02'", TEL);
        requestReset("nobody").andExpect(status().isNoContent());
        requestReset("lead01").andExpect(status().isNoContent());
        requestReset("emp02").andExpect(status().isNoContent());

        verify(sms, never()).send(anyString(), anyString());
        assertThat(audit("PW_RESET", "FAIL", "UNKNOWN_ID")).isEqualTo(1);
        assertThat(audit("PW_RESET", "FAIL", "NO_MOBILE")).isEqualTo(1);
        assertThat(audit("PW_RESET", "FAIL", "DISABLED")).isEqualTo(1);
        // 없는 ID는 입력값을 남기지 않는다
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM tb_cm_audit_h WHERE login_id = 'nobody'",
                Integer.class)).isZero();
    }

    @Test
    void 같은사용자에게_하루5회까지만_보낸다() throws Exception {
        for (int i = 0; i < 6; i++) {
            requestReset("emp01").andExpect(status().isNoContent());
        }
        verify(sms, times(5)).send(eq(TEL), anyString());
        assertThat(audit("PW_RESET", "FAIL", "DAILY_LIMIT")).isEqualTo(1);
    }

    @Test
    void 문자발송이_실패하면_500이고_임시비밀번호를_저장하지_않는다() throws Exception {
        doThrow(new SmsSendException("test", null)).when(sms).send(anyString(), anyString());
        requestReset("emp01").andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.code").value("INTERNAL_ERROR"));
        assertThat(col("temp_password_hash", "emp01")).isNull();
    }

    @Test
    void 비밀번호찾기_검증과_CSRF() throws Exception {
        requestReset("").andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"))
                .andExpect(jsonPath("$.fieldErrors[0].field").value("loginId"));
        mvc.perform(post("/api/auth/password/reset").contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("loginId", "emp01"))))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("CSRF_INVALID"));
        verify(sms, never()).send(anyString(), anyString());
    }

    // ---- ID 찾기 ----

    @Test
    void ID찾기는_이름과_사번이_맞으면_등록휴대전화로_ID를_보낸다() throws Exception {
        findId("정직원테스트01", "E26001", null).andExpect(status().isNoContent());
        verify(sms).send(TEL, "[엠아이웍스] 로그인 ID: emp01");
        assertThat(audit("ID_FIND", "SUCCESS", "BY_EMP_NO")).isEqualTo(1);
    }

    @Test
    void ID찾기는_이름과_휴대전화가_맞으면_보낸다_하이픈은_무시한다() throws Exception {
        findId("정직원테스트01", null, "010-0000-0001").andExpect(status().isNoContent());
        verify(sms).send(TEL, "[엠아이웍스] 로그인 ID: emp01");
        assertThat(audit("ID_FIND", "SUCCESS", "BY_MOBILE")).isEqualTo(1);
    }

    @Test
    void ID찾기_불일치는_같은_204이고_보내지_않는다() throws Exception {
        findId("다른이름", "E26001", null).andExpect(status().isNoContent());
        findId("정직원테스트01", null, "01099999999").andExpect(status().isNoContent());
        // 사번은 맞지만 휴대전화가 없으면 보낼 곳이 없다
        jdbc.update("UPDATE tb_cm_user_m SET emp_no = 'E26002' WHERE login_id = 'lead01'");
        findId("팀장테스트01", "E26002", null).andExpect(status().isNoContent());

        verify(sms, never()).send(anyString(), anyString());
        assertThat(audit("ID_FIND", "FAIL", "NO_MATCH_EMP_NO")).isEqualTo(2);
        assertThat(audit("ID_FIND", "FAIL", "NO_MATCH_MOBILE")).isEqualTo(1);
    }

    @Test
    void ID찾기는_사번과_휴대전화_중_하나만_받는다() throws Exception {
        findId("정직원테스트01", null, null).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"))
                .andExpect(jsonPath("$.fieldErrors[0].field").value("empNo"));
        findId("정직원테스트01", "E26001", TEL).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors[0].field").value("mobileTel"));
        findId("", "E26001", null).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors[0].field").value("userNm"));
        findId("정직원테스트01", null, "010 0000 0001").andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors[0].code").value("INVALID_FORMAT"));
        verify(sms, never()).send(anyString(), anyString());
    }
}
