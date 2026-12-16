package kr.co.miws.homepage.web;

import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HealthController {

    @GetMapping({"/api/health", "/health"})
    public Map<String, String> health() {
        return Map.of(
                "status", "UP",
                "app", "homepage-app"
        );
    }
}
