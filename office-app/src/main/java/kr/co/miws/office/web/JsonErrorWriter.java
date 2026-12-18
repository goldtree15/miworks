package kr.co.miws.office.web;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import kr.co.miws.common.api.ApiError;
import kr.co.miws.common.api.ErrorCode;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;

/** 보안 필터 단계(컨트롤러 밖)에서 같은 형식의 ApiError JSON을 쓴다. */
@Component
public class JsonErrorWriter {

    private final ObjectMapper om;

    public JsonErrorWriter(ObjectMapper om) {
        this.om = om;
    }

    public void write(HttpServletResponse res, ErrorCode code) throws IOException {
        res.setStatus(code.status());
        res.setContentType(MediaType.APPLICATION_JSON_VALUE);
        res.setCharacterEncoding(StandardCharsets.UTF_8.name());
        om.writeValue(res.getOutputStream(), ApiError.of(code, null));
    }
}
