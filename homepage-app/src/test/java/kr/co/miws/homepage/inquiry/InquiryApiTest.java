package kr.co.miws.homepage.inquiry;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Testcontainers
class InquiryApiTest {

    @Container
    @ServiceConnection
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16-alpine");

    private static final AtomicInteger IP_SEQ = new AtomicInteger(1);
    private static final String URL = "/api/public/inquiries";

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper om;
    @Autowired JdbcTemplate jdbc;
    @Autowired HpInquiryRepository repository;
    @Autowired InquiryService service;
    @Autowired InquiryRateLimiter rateLimiter;

    /** 테스트마다 다른 IP를 써서 제출 제한이 서로 영향을 주지 않게 한다. */
    private String ip;

    @BeforeEach
    void setUp() {
        rateLimiter.reset();
        ip = "10.0.0." + IP_SEQ.getAndIncrement();
    }

    private Map<String, Object> validBody() {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("langTp", "KO");
        m.put("companyNm", "  테스트상사  ");
        m.put("contactNm", "홍길동");
        m.put("contactTel", "010-0000-0000");
        m.put("email", "tester@example.com");
        m.put("regionNm", "");
        m.put("inquiryTp", "POPUP");
        m.put("budgetDesc", "미정");
        m.put("hopeDesc", "2027년 3월");
        m.put("inquiryDesc", "팝업스토어 문의입니다.");
        m.put("consentYn", "Y");
        m.put("consentVer", "2026-12");
        m.put("website", "");
        return m;
    }

    private ResultActions submit(Map<String, Object> body) throws Exception {
        return mvc.perform(post(URL)
                .contentType(MediaType.APPLICATION_JSON)
                .content(om.writeValueAsString(body))
                .with(r -> {
                    r.setRemoteAddr(ip);
                    return r;
                }));
    }

    private int countRows() {
        Integer n = jdbc.queryForObject("SELECT COUNT(*) FROM tb_hp_inquiry_m", Integer.class);
        return n == null ? 0 : n;
    }

    @Test
    void 정상_제출하면_201과_접수번호를_돌려주고_저장한다() throws Exception {
        LocalDateTime before = LocalDateTime.now(InquiryService.SEOUL).minusSeconds(5);
        String json = submit(validBody())
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.inquiryNo").exists())
                .andExpect(jsonPath("$.receivedAt").exists())
                .andExpect(jsonPath("$.contactNm").doesNotExist())
                .andExpect(jsonPath("$.email").doesNotExist())
                .andReturn().getResponse().getContentAsString();
        JsonNode res = om.readTree(json);
        String no = res.get("inquiryNo").asText();
        assertThat(no).matches("INQ-\\d{8}-\\d{4}");
        assertThat(res.get("receivedAt").asText()).endsWith("+09:00");

        HpInquiry row = repository.findByInquiryNo(no).orElseThrow();
        assertThat(row.getInquirySts()).isEqualTo("REQ");
        assertThat(row.getLangTp()).isEqualTo("KO");
        assertThat(row.getInquiryTp()).isEqualTo("POPUP");
        assertThat(row.getConsentYn()).isEqualTo("Y");
        assertThat(row.getConsentDt()).isAfter(before);
        assertThat(row.getRegId()).isEqualTo("HP_GUEST");
        assertThat(row.getUpdId()).isEqualTo("HP_GUEST");
        assertThat(row.getPiDelYn()).isEqualTo("N");
        assertThat(row.getUseYn()).isEqualTo("Y");
        assertThat(row.getExpireDate()).isNull();
        assertThat(row.getCompanyNm()).isEqualTo("테스트상사");
        assertThat(row.getRegionNm()).isNull();
        assertThat(row.getConsentVer()).isEqualTo("2026-12");
    }

    @Test
    void 필수값_누락과_길이초과는_400_fieldErrors() throws Exception {
        Map<String, Object> body = validBody();
        body.remove("contactNm");
        body.put("email", "  ");
        body.put("inquiryDesc", "가".repeat(2001));
        body.put("companyNm", "a".repeat(101));
        body.put("contactTel", "abc");
        int before = countRows();

        String json = submit(body)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"))
                .andExpect(jsonPath("$.message").exists())
                .andReturn().getResponse().getContentAsString();
        Map<String, String> errors = fieldErrors(json);
        assertThat(errors).containsEntry("contactNm", "REQUIRED")
                .containsEntry("email", "REQUIRED")
                .containsEntry("inquiryDesc", "TOO_LONG")
                .containsEntry("companyNm", "TOO_LONG")
                .containsEntry("contactTel", "INVALID_FORMAT");
        assertThat(countRows()).isEqualTo(before);
    }

    @Test
    void 이메일_형식이_틀리면_400() throws Exception {
        Map<String, Object> body = validBody();
        body.put("email", "not-an-email");
        String json = submit(body).andExpect(status().isBadRequest()).andReturn().getResponse().getContentAsString();
        assertThat(fieldErrors(json)).containsEntry("email", "INVALID_FORMAT");
    }

    @Test
    void 동의하지_않으면_400() throws Exception {
        Map<String, Object> body = validBody();
        body.put("consentYn", "N");
        String json = submit(body).andExpect(status().isBadRequest()).andReturn().getResponse().getContentAsString();
        assertThat(fieldErrors(json)).containsEntry("consentYn", "CONSENT_REQUIRED");

        body.remove("consentYn");
        json = submit(body).andExpect(status().isBadRequest()).andReturn().getResponse().getContentAsString();
        assertThat(fieldErrors(json)).containsEntry("consentYn", "REQUIRED");
    }

    @Test
    void 없는_문의유형이나_언어코드는_400() throws Exception {
        Map<String, Object> body = validBody();
        body.put("inquiryTp", "NOPE");
        body.put("langTp", "JP");
        String json = submit(body).andExpect(status().isBadRequest()).andReturn().getResponse().getContentAsString();
        assertThat(fieldErrors(json)).containsEntry("inquiryTp", "INVALID_CODE").containsEntry("langTp", "INVALID_CODE");
    }

    @Test
    void 잘못된_JSON은_400_INVALID_REQUEST() throws Exception {
        mvc.perform(post(URL).contentType(MediaType.APPLICATION_JSON).content("{not json")
                        .with(r -> {
                            r.setRemoteAddr(ip);
                            return r;
                        }))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_REQUEST"))
                .andExpect(jsonPath("$.fieldErrors").isArray());
    }

    @Test
    void 허니팟이_채워지면_201이지만_저장하지_않는다() throws Exception {
        Map<String, Object> body = validBody();
        body.put("website", "http://spam.example");
        body.put("contactNm", ""); // 허니팟은 검증보다 먼저 본다
        int before = countRows();
        String json = submit(body)
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        String no = om.readTree(json).get("inquiryNo").asText();
        assertThat(no).matches("INQ-\\d{8}-\\d{4}");
        assertThat(countRows()).isEqualTo(before);
    }

    @Test
    void 같은_IP에서_제한_횟수를_넘으면_429() throws Exception {
        for (int i = 0; i < 5; i++) {
            submit(validBody()).andExpect(status().isCreated());
        }
        submit(validBody())
                .andExpect(status().isTooManyRequests())
                .andExpect(header().exists("Retry-After"))
                .andExpect(jsonPath("$.code").value("RATE_LIMITED"));

        ip = "10.9.9.9"; // 다른 IP는 영향 없음
        submit(validBody()).andExpect(status().isCreated());
    }

    @Test
    void X_Forwarded_For는_기본설정에서_무시한다() throws Exception {
        for (int i = 0; i < 5; i++) {
            mvc.perform(post(URL).contentType(MediaType.APPLICATION_JSON)
                            .content(om.writeValueAsString(validBody()))
                            .header("X-Forwarded-For", "192.168.0." + i)
                            .with(r -> {
                                r.setRemoteAddr(ip);
                                return r;
                            }))
                    .andExpect(status().isCreated());
        }
        mvc.perform(post(URL).contentType(MediaType.APPLICATION_JSON)
                        .content(om.writeValueAsString(validBody()))
                        .header("X-Forwarded-For", "192.168.0.99")
                        .with(r -> {
                            r.setRemoteAddr(ip);
                            return r;
                        }))
                .andExpect(status().isTooManyRequests());
    }

    @Test
    void 동시에_제출해도_접수번호는_형식에_맞고_중복되지_않는다() throws Exception {
        int n = 8;
        ExecutorService pool = Executors.newFixedThreadPool(n);
        try {
            List<Callable<String>> tasks = new ArrayList<>();
            for (int i = 0; i < n; i++) {
                InquirySubmitRequest req = new InquirySubmitRequest("EN", null, "Tester " + i, "+82 10-0000-0000",
                        "t" + i + "@example.com", null, "ETC", null, null, "concurrent " + i, "Y", null, null);
                tasks.add(() -> service.submit(req).inquiryNo());
            }
            Set<String> nos = new HashSet<>();
            for (Future<String> f : pool.invokeAll(tasks)) {
                nos.add(f.get());
            }
            assertThat(nos).hasSize(n);
            String today = java.time.LocalDate.now(InquiryService.SEOUL).format(DateTimeFormatter.BASIC_ISO_DATE);
            assertThat(nos).allSatisfy(no -> assertThat(no).matches("INQ-" + today + "-\\d{4}"));
            Integer last = jdbc.queryForObject(
                    "SELECT issue_cnt FROM tb_cm_numbering_m WHERE numbering_tp = 'INQ' AND sub_tp = '-' AND base_date = ?::date", Integer.class,
                    java.time.LocalDate.now(InquiryService.SEOUL).toString());
            Integer stored = jdbc.queryForObject(
                    "SELECT COUNT(*) FROM tb_hp_inquiry_m WHERE inquiry_no LIKE ?", Integer.class,
                    "INQ-" + today + "-%");
            assertThat(last).isEqualTo(stored);
        } finally {
            pool.shutdownNow();
        }
    }

    @Test
    void 접수번호_형식() {
        assertThat(InquiryNoGenerator.format(java.time.LocalDate.of(2026, 1, 5), 7)).isEqualTo("INQ-20260105-0007");
    }

    private Map<String, String> fieldErrors(String json) throws Exception {
        Map<String, String> m = new LinkedHashMap<>();
        for (JsonNode e : om.readTree(json).get("fieldErrors")) {
            m.put(e.get("field").asText(), e.get("code").asText());
        }
        return m;
    }
}
