package kr.co.miws.common.file;

/**
 * 첨부 검사 결과 하나. 통과하면 {@code type}이 있고 {@code error}가 null이다.
 *
 * @param error 실패 이유: FILE_TYPE_NOT_ALLOWED(확장자 또는 내용이 허용 형식이 아님)
 */
public record AttachmentCheck(AttachmentType type, String error) {
    public boolean ok() {
        return error == null;
    }
}
