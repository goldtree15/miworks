package kr.co.miws.office.web;

import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Auth stub for shared GW+ERP login UI.
 *
 * <p>TODO(auth): Implement against {@code tb_cm_user_m} after common-tables Flyway
 * merges. Verify password with argon2id/bcrypt against {@code password_hash} only.
 * Do not log or return password or hash values. Enforce lock after 5 failures and
 * first-login password change ({@code pw_init_yn}).
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    public record LoginRequest(String loginId, String password) {}

    @PostMapping("/login")
    public ResponseEntity<Map<String, String>> login(@RequestBody(required = false) LoginRequest body) {
        // Intentionally unimplemented — UI wiring only. No credential checks here.
        return ResponseEntity.status(HttpStatus.NOT_IMPLEMENTED)
                .body(Map.of(
                        "message",
                        "인증 API 미구현. 공통 테이블(tb_cm_user_m)·시드 머지 후 로그인 API를 연결하세요."));
    }
}