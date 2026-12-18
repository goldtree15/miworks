package kr.co.miws.office.web;

import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.databind.DeserializationContext;
import com.fasterxml.jackson.databind.JsonDeserializer;
import com.fasterxml.jackson.datatype.jsr310.ser.LocalDateTimeSerializer;
import java.io.IOException;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import org.springframework.boot.autoconfigure.jackson.Jackson2ObjectMapperBuilderCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * 일시 JSON 규칙(KST): 서버의 {@code LocalDateTime}(KST 벽시계 시각)을 {@code 2026-12-18T10:43:00+09:00}로 쓴다.
 * 요청의 일시는 오프셋을 포함한 ISO 8601만 받고, KST 시각으로 바꿔 {@code LocalDateTime}에 넣는다.
 * 일자({@code LocalDate})는 기본 형식 {@code 2026-12-18}.
 */
@Configuration
public class KstJacksonConfig {

    static final ZoneId KST = ZoneId.of("Asia/Seoul");
    static final DateTimeFormatter OUT = DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss'+09:00'");

    @Bean
    Jackson2ObjectMapperBuilderCustomizer kstDateTime() {
        return builder -> builder
                .serializerByType(LocalDateTime.class, new LocalDateTimeSerializer(OUT))
                .deserializerByType(LocalDateTime.class, new KstLocalDateTimeDeserializer());
    }

    static final class KstLocalDateTimeDeserializer extends JsonDeserializer<LocalDateTime> {
        @Override
        public LocalDateTime deserialize(JsonParser p, DeserializationContext ctxt) throws IOException {
            String text = p.getValueAsString();
            if (text == null || text.isBlank()) {
                return null;
            }
            try {
                return OffsetDateTime.parse(text.trim()).atZoneSameInstant(KST).toLocalDateTime();
            } catch (DateTimeParseException e) {
                return (LocalDateTime) ctxt.handleWeirdStringValue(LocalDateTime.class, text,
                        "일시는 오프셋을 포함한 ISO 8601 형식이어야 합니다(예 2026-12-18T10:43:00+09:00).");
            }
        }
    }
}
