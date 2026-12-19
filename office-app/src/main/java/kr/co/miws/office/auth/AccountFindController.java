package kr.co.miws.office.auth;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import kr.co.miws.office.permission.PublicApi;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 로그인 전 ID 찾기·비밀번호 찾기. 로그인 없이 부르지만 CSRF는 필요하다(먼저 GET /api/auth/csrf).
 * 일치 여부와 상관없이 204를 준다(계정 존재 노출 금지). 계약: docs/api/office-auth.openapi.yaml
 */
@RestController
@RequestMapping("/api/auth")
public class AccountFindController {

    public record PasswordResetRequest(
            @NotBlank @Size(max = 20) String loginId) {}

    /** 사번·휴대전화는 둘 중 하나만. 휴대전화는 숫자와 하이픈을 받아 숫자만 비교한다. */
    public record LoginIdFindRequest(
            @NotBlank @Size(max = 100) String userNm,
            @Size(max = 20) String empNo,
            @Size(max = 20) @Pattern(regexp = "^[0-9-]*$") String mobileTel) {}

    private final AccountFindService service;

    public AccountFindController(AccountFindService service) {
        this.service = service;
    }

    @PublicApi
    @PostMapping("/password/reset")
    public ResponseEntity<Void> resetPassword(@Valid @RequestBody PasswordResetRequest body) {
        service.resetPassword(body.loginId());
        return ResponseEntity.noContent().build();
    }

    @PublicApi
    @PostMapping("/login-id/find")
    public ResponseEntity<Void> findLoginId(@Valid @RequestBody LoginIdFindRequest body) {
        service.findLoginId(body.userNm(), body.empNo(), body.mobileTel());
        return ResponseEntity.noContent().build();
    }
}
