package kr.co.miws.office.web;

import java.util.Map;
import kr.co.miws.office.permission.PublicApi;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HealthController {

    @PublicApi
    @GetMapping({"/api/health", "/health"})
    public Map<String, String> health() {
        return Map.of(
                "status", "UP",
                "app", "office-app"
        );
    }
}
