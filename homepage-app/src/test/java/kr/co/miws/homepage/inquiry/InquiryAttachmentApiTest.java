package kr.co.miws.homepage.inquiry;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.util.HexFormat;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;
import kr.co.miws.common.file.FileProperties;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockMultipartHttpServletRequestBuilder;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

/** 문의 첨부(multipart). 합계 상한은 테스트에서 2KB로 줄여 확인한다. */
@SpringBootTest(properties = "miworks.inquiry.attachment.max-total-size=2KB")
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Testcontainers
class InquiryAttachmentApiTest {

    @Container
    @ServiceConnection
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16-alpine");

    private static final AtomicInteger IP_SEQ = new AtomicInteger(1);
    private static final String URL = "/api/public/inquiries";
    private static final byte[] PDF = "%PDF-1.4\n테스트".getBytes(StandardCharsets.UTF_8);
    private static final byte[] PNG = {(byte) 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A, 0, 0};

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper om;
    @Autowired JdbcTemplate jdbc;
    @Autowired InquiryRateLimiter rateLimiter;
    @Autowired FileProperties fileProps;

    private String ip;

    @BeforeEach
    void setUp() {
        rateLimiter.reset();
        ip = "10.1.0." + IP_SEQ.getAndIncrement();
    }

    private Map<String, Object> validBody() {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("langTp", "KO");
        m.put("contactNm", "홍길동");
        m.put("contactTel", "010-0000-0000");
        m.put("email", "tester@example.com");
        m.put("inquiryTp", "POPUP");
        m.put("inquiryDesc", "첨부 문의입니다.");
        m.put("consentYn", "Y");
        m.put("website", "");
        return m;
    }

    private ResultActions submit(Map<String, Object> body, MockMultipartFile... files) throws Exception {
        MockMultipartHttpServletRequestBuilder req = multipart(URL);
        if (body != null) {
            req.file(new MockMultipartFile("inquiry", "", MediaType.APPLICATION_JSON_VALUE,
                    om.writeValueAsBytes(body)));
        }
        for (MockMultipartFile f : files) {
            req.file(f);
        }
        return mvc.perform(req.with(r -> {
            r.setRemoteAddr(ip);
            return r;
        }));
    }

    private static MockMultipartFile file(String name, byte[] content) {
        return new MockMultipartFile("files", name, MediaType.APPLICATION_OCTET_STREAM_VALUE, content);
    }

    private static byte[] zip(String... entries) throws Exception {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        try (ZipOutputStream z = new ZipOutputStream(out)) {
            for (String e : entries) {
                z.putNextEntry(new ZipEntry(e));
                z.write("x".getBytes(StandardCharsets.US_ASCII));
                z.closeEntry();
            }
        }
        return out.toByteArray();
    }

    private int count(String table) {
        Integer n = jdbc.queryForObject("SELECT COUNT(*) FROM " + table, Integer.class);
        return n == null ? 0 : n;
    }

    private String fileError(ResultActions r) throws Exception {
        String json = r.andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"))
                .andReturn().getResponse().getContentAsString();
        var errors = om.readTree(json).get("fieldErrors");
        assertThat(errors).hasSize(1);
        assertThat(errors.get(0).get("field").asText()).isEqualTo("files");
        return errors.get(0).get("code").asText();
    }

    @Test
    void 첨부와_함께_제출하면_파일을_저장하고_메타와_연결을_남긴다() throws Exception {
        String json = submit(validBody(), file("../../기획서.pdf", PDF), file("참고.PNG", PNG))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        String no = om.readTree(json).get("inquiryNo").asText();

        List<Map<String, Object>> rows = jdbc.queryForList("""
                SELECT f.file_key, f.file_nm, f.file_ext, f.file_size, f.file_hash, f.file_path, f.del_yn, f.reg_id,
                       s.sort_ord
                  FROM tb_hp_inquiry_file_s s
                  JOIN tb_hp_inquiry_m m ON m.seq = s.inquiry_seq
                  JOIN tb_cm_file_m f ON f.seq = s.file_seq
                 WHERE m.inquiry_no = ?
                 ORDER BY s.sort_ord
                """, no);
        assertThat(rows).hasSize(2);
        Map<String, Object> pdf = rows.get(0);
        assertThat(pdf.get("file_nm")).isEqualTo("기획서.pdf");
        assertThat(pdf.get("file_ext")).isEqualTo("pdf");
        assertThat(((Number) pdf.get("file_size")).longValue()).isEqualTo(PDF.length);
        assertThat(pdf.get("del_yn")).isEqualTo("N");
        assertThat(pdf.get("reg_id")).isEqualTo("HP_GUEST");
        assertThat((String) pdf.get("file_path"))
                .matches("hp/inquiry/\\d{4}/\\d{2}/" + pdf.get("file_key"))
                .doesNotContain("기획서");
        assertThat(rows.get(1).get("file_ext")).isEqualTo("png");

        Path saved = Path.of(fileProps.localRoot()).resolve((String) pdf.get("file_path"));
        assertThat(Files.readAllBytes(saved)).isEqualTo(PDF);
        String sha = HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(PDF));
        assertThat(pdf.get("file_hash")).isEqualTo(sha);
    }

    @Test
    void multipart로_첨부_없이_제출해도_된다() throws Exception {
        int before = count("tb_cm_file_m");
        submit(validBody()).andExpect(status().isCreated());
        assertThat(count("tb_cm_file_m")).isEqualTo(before);
    }

    @Test
    void 개수를_넘으면_400_TOO_MANY_FILES이고_아무것도_저장하지_않는다() throws Exception {
        int inquiries = count("tb_hp_inquiry_m");
        int files = count("tb_cm_file_m");
        String code = fileError(submit(validBody(),
                file("a.pdf", PDF), file("b.pdf", PDF), file("c.pdf", PDF), file("d.pdf", PDF)));
        assertThat(code).isEqualTo("TOO_MANY_FILES");
        assertThat(count("tb_hp_inquiry_m")).isEqualTo(inquiries);
        assertThat(count("tb_cm_file_m")).isEqualTo(files);
    }

    @Test
    void 크기_합계를_넘으면_400_FILE_TOO_LARGE() throws Exception {
        byte[] big = new byte[1500];
        System.arraycopy(PDF, 0, big, 0, PDF.length);
        assertThat(fileError(submit(validBody(), file("a.pdf", big), file("b.pdf", big)))).isEqualTo("FILE_TOO_LARGE");
    }

    @Test
    void 빈_파일은_400_FILE_TOO_LARGE() throws Exception {
        assertThat(fileError(submit(validBody(), file("a.pdf", new byte[0])))).isEqualTo("FILE_TOO_LARGE");
    }

    @Test
    void 허용하지_않는_확장자는_400_FILE_TYPE_NOT_ALLOWED() throws Exception {
        for (String name : List.of("a.zip", "a.svg", "a.html", "a.exe", "noext")) {
            assertThat(fileError(submit(validBody(), file(name, PDF)))).as(name).isEqualTo("FILE_TYPE_NOT_ALLOWED");
        }
    }

    @Test
    void 확장자와_내용이_다르면_400_FILE_TYPE_NOT_ALLOWED() throws Exception {
        byte[] exe = {'M', 'Z', (byte) 0x90, 0, 3, 0, 0, 0};
        assertThat(fileError(submit(validBody(), file("a.pdf", exe)))).isEqualTo("FILE_TYPE_NOT_ALLOWED");
        assertThat(fileError(submit(validBody(), file("a.jpg", PNG)))).isEqualTo("FILE_TYPE_NOT_ALLOWED");
        // 아무 zip이나 docx·hwpx로 이름만 바꾼 것은 받지 않는다
        assertThat(fileError(submit(validBody(), file("a.docx", zip("evil.exe"))))).isEqualTo("FILE_TYPE_NOT_ALLOWED");
        assertThat(fileError(submit(validBody(), file("a.hwpx", zip("evil.exe"))))).isEqualTo("FILE_TYPE_NOT_ALLOWED");
    }

    @Test
    void 오피스_zip_형식은_필수_항목이_있으면_받는다() throws Exception {
        submit(validBody(), file("a.docx", zip("[Content_Types].xml", "word/document.xml")))
                .andExpect(status().isCreated());
        submit(validBody(), file("a.hwpx", zip("mimetype", "Contents/content.hpf")))
                .andExpect(status().isCreated());
    }

    @Test
    void 허니팟이_채워지면_201이지만_문의도_파일도_저장하지_않는다() throws Exception {
        int inquiries = count("tb_hp_inquiry_m");
        int files = count("tb_cm_file_m");
        Map<String, Object> body = validBody();
        body.put("website", "http://spam.example");
        submit(body, file("a.pdf", PDF)).andExpect(status().isCreated()).andExpect(jsonPath("$.inquiryNo").exists());
        assertThat(count("tb_hp_inquiry_m")).isEqualTo(inquiries);
        assertThat(count("tb_cm_file_m")).isEqualTo(files);
    }

    @Test
    void 입력_오류와_첨부_오류를_함께_돌려준다() throws Exception {
        Map<String, Object> body = validBody();
        body.remove("contactNm");
        String json = submit(body, file("a.zip", PDF))
                .andExpect(status().isBadRequest())
                .andReturn().getResponse().getContentAsString();
        assertThat(json).contains("\"contactNm\"").contains("\"files\"");
    }

    @Test
    void inquiry_파트가_없으면_400_INVALID_REQUEST() throws Exception {
        submit(null, file("a.pdf", PDF))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_REQUEST"));
    }
}
