package kr.co.miws.common.api;

/**
 * API 오류 코드 목록(한 곳에서 관리). 응답 본문 {@code code}와 HTTP 상태를 함께 정한다.
 * 화면은 HTTP 상태가 아니라 {@code code}로 분기한다. 새 코드는 여기와 docs/api-guide.md 오류 코드 표에 같이 추가한다.
 */
public enum ErrorCode {

    // 400 요청 오류
    INVALID_REQUEST(400, "요청 형식이 올바르지 않습니다."),
    VALIDATION_FAILED(400, "입력 값을 확인해 주세요."),
    PASSWORD_POLICY(400, "비밀번호 규칙에 맞지 않습니다."),
    PASSWORD_REUSED(400, "현재 또는 직전에 사용한 비밀번호는 다시 쓸 수 없습니다."),
    CURRENT_PASSWORD_MISMATCH(400, "현재 비밀번호가 올바르지 않습니다."),

    // 401 인증
    UNAUTHENTICATED(401, "로그인이 필요합니다."),
    INVALID_CREDENTIALS(401, "아이디 또는 비밀번호가 올바르지 않습니다."),

    // 403 권한·보안
    ACCESS_DENIED(403, "권한이 없습니다."),
    CSRF_INVALID(403, "보안 토큰이 없거나 만료되었습니다. 새로고침 후 다시 시도해 주세요."),
    ACCOUNT_DISABLED(403, "사용이 중지된 계정입니다. 관리자에게 문의해 주세요."),
    PASSWORD_CHANGE_REQUIRED(403, "비밀번호를 변경한 뒤 이용할 수 있습니다."),

    // 404·405·409·413·423·429
    NOT_FOUND(404, "대상을 찾을 수 없습니다."),
    METHOD_NOT_ALLOWED(405, "지원하지 않는 요청 방식입니다."),
    DUPLICATE_KEY(409, "이미 등록된 값입니다."),
    INVALID_STATE(409, "지금 상태에서는 할 수 없는 요청입니다."),
    PAYLOAD_TOO_LARGE(413, "요청 크기가 너무 큽니다. 첨부파일 크기를 확인해 주세요."),
    ACCOUNT_LOCKED(423, "계정이 잠겼습니다. 관리자에게 잠금 해제를 요청해 주세요."),
    RATE_LIMITED(429, "잠시 후 다시 시도해 주세요."),

    // 500
    INTERNAL_ERROR(500, "처리 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.");

    private final int status;
    private final String defaultMessage;

    ErrorCode(int status, String defaultMessage) {
        this.status = status;
        this.defaultMessage = defaultMessage;
    }

    public int status() {
        return status;
    }

    public String defaultMessage() {
        return defaultMessage;
    }
}
