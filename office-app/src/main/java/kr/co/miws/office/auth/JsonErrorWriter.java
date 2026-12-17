package kr.co.miws.office.auth;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;

/** 보안 필터 단계에서 ApiError JSON을 쓴다. */
@Component
public class JsonErrorWriter {

    private final ObjectMapper om;

    public JsonErrorWriter(ObjectMapper om) {
        this.om = om;
    }

    public void write(HttpServletResponse res, int status, String code, String message) throws IOException {
        res.setStatus(status);
        res.setContentType(MediaType.APPLICATION_JSON_VALUE);
        res.setCharacterEncoding(StandardCharsets.UTF_8.name());
        om.writeValue(res.getOutputStream(), ApiError.of(code, message));
    }
}
