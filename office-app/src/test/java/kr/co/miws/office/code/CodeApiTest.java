package kr.co.miws.office.code;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.endsWith;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import kr.co.miws.office.ApiTestSupport;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;

class CodeApiTest extends ApiTestSupport {

    Session admin;

    @BeforeEach
    void setUp() throws Exception {
        resetSeedUsers();
        jdbc.update("DELETE FROM tb_cm_code_d WHERE group_cd LIKE 'T\\_%'");
        jdbc.update("DELETE FROM tb_cm_code_m WHERE group_cd LIKE 'T\\_%'");
        jdbc.update("DELETE FROM tb_cm_audit_h");
        jdbc.update("UPDATE tb_cm_user_module_s SET revoke_dt = NULL WHERE login_id = 'admin'");
        admin = loginAs("admin");
    }

    private ResultActions postJson(Session s, String uri, Object body) throws Exception {
        return mvc.perform(s.apply(post(uri)).contentType(MediaType.APPLICATION_JSON).content(json(body)));
    }

    private ResultActions putJson(Session s, String uri, Object body) throws Exception {
        return mvc.perform(s.apply(put(uri)).contentType(MediaType.APPLICATION_JSON).content(json(body)));
    }

    private void createGroup(String cd, String nm) throws Exception {
        postJson(admin, "/api/code-groups", Map.of("groupCd", cd, "groupNm", nm, "useYn", "Y"))
                .andExpect(status().isCreated());
    }

    @Test
    void 공통코드_시드가_들어있다() {
        assertThat(jdbc.queryForList(
                "SELECT group_cd || ':' || code_cd FROM tb_cm_code_d WHERE group_cd IN ('YN_CD','SYS_CD','NUMBERING_TP') ORDER BY group_cd, sort_ord",
                String.class))
                .containsExactly("NUMBERING_TP:INQ", "SYS_CD:CM", "SYS_CD:GW", "SYS_CD:ERP", "SYS_CD:HP",
                        "YN_CD:Y", "YN_CD:N");
    }

    @Test
    void 그룹_등록하면_201과_등록자_KST일시_감사로그() throws Exception {
        postJson(admin, "/api/code-groups", Map.of("groupCd", "T_COLOR", "groupNm", "색상", "useYn", "Y"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.groupCd").value("T_COLOR"))
                .andExpect(jsonPath("$.useYn").value("Y"))
                .andExpect(jsonPath("$.regId").value("admin"))
                .andExpect(jsonPath("$.updId").value("admin"))
                .andExpect(jsonPath("$.regDt").value(endsWith("+09:00")))
                .andExpect(jsonPath("$.seq").doesNotExist());
        assertThat(jdbc.queryForMap("""
                SELECT action_cd, menu_cd, target_tp, target_key, reg_id FROM tb_cm_audit_h
                 WHERE action_cd = 'CREATE'""")).containsEntry("menu_cd", "CM_CODE")
                .containsEntry("target_tp", "CM_CODE_M").containsEntry("target_key", "T_COLOR")
                .containsEntry("reg_id", "admin");
        // DB에는 KST 벽시계 시각(오프셋 없음)으로 저장된다: 응답 시각과 같은 값
        String regDt = jdbc.queryForObject(
                "SELECT to_char(reg_dt, 'YYYY-MM-DD\"T\"HH24:MI:SS') FROM tb_cm_code_m WHERE group_cd='T_COLOR'",
                String.class);
        mvc.perform(get("/api/code-groups/T_COLOR").session(admin.http()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.regDt").value(regDt + "+09:00"));
    }

    @Test
    void 입력_검증_오류는_400과_필드별_코드() throws Exception {
        postJson(admin, "/api/code-groups", Map.of("groupCd", "lower-case", "useYn", "X"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"))
                .andExpect(jsonPath("$.fieldErrors[?(@.field=='groupCd')].code").value(contains("INVALID_FORMAT")))
                .andExpect(jsonPath("$.fieldErrors[?(@.field=='groupNm')].code").value(contains("REQUIRED")))
                .andExpect(jsonPath("$.fieldErrors[?(@.field=='groupNm')].message").value(contains("필수 입력 항목입니다.")))
                .andExpect(jsonPath("$.fieldErrors[?(@.field=='useYn')].message").value(contains("Y 또는 N이어야 합니다.")))
                .andExpect(jsonPath("$.fieldErrors[?(@.field=='useYn')].code").value(contains("INVALID_CODE")));
        postJson(admin, "/api/code-groups", Map.of("groupCd", "T_LONG", "groupNm", "가".repeat(51), "useYn", "Y"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors[0].code").value("TOO_LONG"))
                .andExpect(jsonPath("$.fieldErrors[0].message").value("50자 이하로 입력해 주세요."));
        mvc.perform(admin.apply(post("/api/code-groups")).contentType(MediaType.APPLICATION_JSON).content("{bad"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_REQUEST"))
                .andExpect(jsonPath("$.fieldErrors").isEmpty());
    }

    @Test
    void 중복_그룹은_409() throws Exception {
        createGroup("T_DUP", "중복");
        postJson(admin, "/api/code-groups", Map.of("groupCd", "T_DUP", "groupNm", "다시", "useYn", "Y"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("DUPLICATE_KEY"))
                .andExpect(jsonPath("$.fieldErrors[0].field").value("groupCd"))
                .andExpect(jsonPath("$.fieldErrors[0].code").value("DUPLICATE"));
    }

    @Test
    void 그룹_목록_페이징_정렬_검색() throws Exception {
        createGroup("ZT_A", "가");
        createGroup("ZT_B", "나");
        createGroup("ZT_C", "다");
        mvc.perform(get("/api/code-groups").session(admin.http())
                        .param("keyword", "zt_").param("page", "1").param("size", "2").param("sort", "groupCd,desc"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[*].groupCd").value(contains("ZT_C", "ZT_B")))
                .andExpect(jsonPath("$.page").value(1))
                .andExpect(jsonPath("$.size").value(2))
                .andExpect(jsonPath("$.totalCount").value(3))
                .andExpect(jsonPath("$.totalPages").value(2));
        mvc.perform(get("/api/code-groups").session(admin.http()).param("keyword", "zt_").param("page", "2")
                        .param("size", "2").param("sort", "groupCd,desc"))
                .andExpect(jsonPath("$.items[*].groupCd").value(contains("ZT_A")));
        // 기본값: page 1, size 20, groupCd 오름차순
        mvc.perform(get("/api/code-groups").session(admin.http()))
                .andExpect(jsonPath("$.page").value(1))
                .andExpect(jsonPath("$.size").value(20));
        mvc.perform(get("/api/code-groups").session(admin.http()).param("sort", "group_cd,asc"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors[0].field").value("sort"));
        mvc.perform(get("/api/code-groups").session(admin.http()).param("size", "101"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors[0].code").value("OUT_OF_RANGE"));
        mvc.perform(get("/api/code-groups").session(admin.http()).param("useYn", "N").param("keyword", "zt_"))
                .andExpect(jsonPath("$.totalCount").value(0));
    }

    @Test
    void 그룹_수정은_바뀐_컬럼만_감사로그에_남기고_변경이_없으면_남기지_않는다() throws Exception {
        createGroup("T_UPD", "수정전");
        putJson(admin, "/api/code-groups/T_UPD", Map.of("groupNm", "수정후", "useYn", "N"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.groupNm").value("수정후"))
                .andExpect(jsonPath("$.useYn").value("N"));
        putJson(admin, "/api/code-groups/T_UPD", Map.of("groupNm", "수정후", "useYn", "N"))
                .andExpect(status().isOk());
        assertThat(jdbc.queryForList("SELECT changed_cols FROM tb_cm_audit_h WHERE action_cd = 'UPDATE'", String.class))
                .containsExactly("group_nm,use_yn");
        putJson(admin, "/api/code-groups/T_NONE", Map.of("groupNm", "x", "useYn", "Y"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("NOT_FOUND"));
    }

    @Test
    void 상세코드_등록_목록_수정() throws Exception {
        createGroup("T_SIZE", "크기");
        Map<String, Object> l = new HashMap<>(Map.of("codeCd", "L", "codeNm", "대", "sortOrd", 30, "useYn", "Y"));
        postJson(admin, "/api/code-groups/T_SIZE/codes", l).andExpect(status().isCreated());
        postJson(admin, "/api/code-groups/T_SIZE/codes",
                Map.of("codeCd", "S", "codeNm", "소", "codeDesc", "작은 것", "sortOrd", 10, "useYn", "Y"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.codeDesc").value("작은 것"));
        postJson(admin, "/api/code-groups/T_SIZE/codes", l).andExpect(status().isConflict());
        postJson(admin, "/api/code-groups/T_NONE/codes", l).andExpect(status().isNotFound());

        mvc.perform(get("/api/code-groups/T_SIZE/codes").session(admin.http()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[*].codeCd").value(contains("S", "L")))
                .andExpect(jsonPath("$.page").doesNotExist());

        putJson(admin, "/api/code-groups/T_SIZE/codes/L",
                Map.of("codeNm", "대형", "sortOrd", 30, "useYn", "N"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.codeNm").value("대형"));
        mvc.perform(get("/api/code-groups/T_SIZE/codes").session(admin.http()).param("useYn", "Y"))
                .andExpect(jsonPath("$.items[*].codeCd").value(contains("S")));
        assertThat(jdbc.queryForObject(
                "SELECT target_key FROM tb_cm_audit_h WHERE action_cd='UPDATE' AND target_tp='CM_CODE_D'", String.class))
                .isEqualTo("T_SIZE:L");
        mvc.perform(get("/api/code-groups/T_SIZE/codes/ZZ").session(admin.http()))
                .andExpect(status().isNotFound());
    }

    @Test
    void 선택상자용_코드는_로그인한_누구나_사용중인_것만() throws Exception {
        Session emp = loginAs("emp01");
        mvc.perform(get("/api/codes/YN_CD").session(emp.http()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[*].codeCd").value(contains("Y", "N")))
                .andExpect(jsonPath("$.items[0].codeNm").value("예"))
                .andExpect(jsonPath("$.items[0].regId").doesNotExist());
        mvc.perform(get("/api/codes/NO_SUCH").session(emp.http())).andExpect(status().isNotFound());
        mvc.perform(get("/api/codes/YN_CD")).andExpect(status().isUnauthorized());
    }

    @Test
    void 메뉴_권한이_없으면_403_세션이_없으면_401_CSRF가_없으면_403() throws Exception {
        for (String user : List.of("emp01", "lead02", "mgmt01")) {
            Session s = loginAs(user);
            mvc.perform(get("/api/code-groups").session(s.http()))
                    .andExpect(status().isForbidden())
                    .andExpect(jsonPath("$.code").value("ACCESS_DENIED"));
            postJson(s, "/api/code-groups", Map.of("groupCd", "T_X", "groupNm", "x", "useYn", "Y"))
                    .andExpect(status().isForbidden());
        }
        mvc.perform(get("/api/code-groups")).andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHENTICATED"));
        mvc.perform(post("/api/code-groups").session(admin.http()).contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("groupCd", "T_X", "groupNm", "x", "useYn", "Y"))))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("CSRF_INVALID"));
    }

    @Test
    void 권한_변경은_재로그인_없이_바로_반영된다() throws Exception {
        mvc.perform(get("/api/code-groups").session(admin.http())).andExpect(status().isOk());
        // 모듈 권한 회수 → 같은 세션에서 바로 403
        jdbc.update("UPDATE tb_cm_user_module_s SET revoke_dt = CURRENT_TIMESTAMP WHERE login_id='admin' AND module_cd='CM'");
        mvc.perform(get("/api/code-groups").session(admin.http())).andExpect(status().isForbidden());
        jdbc.update("UPDATE tb_cm_user_module_s SET revoke_dt = NULL WHERE login_id='admin' AND module_cd='CM'");
        // 행위별 권한: 수정 권한만 끄면 조회는 되고 수정은 403
        jdbc.update("UPDATE tb_cm_role_menu_s SET update_yn='N' WHERE role_cd='ADMIN' AND menu_cd='CM_CODE'");
        try {
            mvc.perform(get("/api/code-groups/YN_CD").session(admin.http())).andExpect(status().isOk());
            putJson(admin, "/api/code-groups/YN_CD", Map.of("groupNm", "여부", "useYn", "Y"))
                    .andExpect(status().isForbidden());
        } finally {
            jdbc.update("UPDATE tb_cm_role_menu_s SET update_yn='Y' WHERE role_cd='ADMIN' AND menu_cd='CM_CODE'");
        }
    }

    @Test
    void 내_메뉴는_조회권한과_모듈권한이_있는_것만() throws Exception {
        mvc.perform(get("/api/auth/menus").session(admin.http()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[*].menuCd").value(hasItem("CM_CODE")))
                .andExpect(jsonPath("$.items[?(@.menuCd=='CM_CODE')].createYn").value(contains("Y")))
                .andExpect(jsonPath("$.items[?(@.menuCd=='CM_CODE')].deleteYn").value(contains("N")))
                .andExpect(jsonPath("$.items[?(@.menuCd=='CM_CODE')].menuUri").value(contains("/cm/codes")));
        Session emp = loginAs("emp01");
        mvc.perform(get("/api/auth/menus").session(emp.http()))
                .andExpect(jsonPath("$.items[*].menuCd").value(not(hasItem("CM_CODE"))))
                .andExpect(jsonPath("$.items[*].menuCd").value(hasItem("GW_HOME")));
    }
}
