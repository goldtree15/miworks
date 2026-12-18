package kr.co.miws.common.api;

/**
 * 검색어 부분 일치(LIKE) 패턴. 사용자가 입력한 %·_·\ 는 와일드카드가 아니라 글자로 찾는다.
 * 대소문자는 무시한다(소문자로 바꾼 컬럼과 비교).
 */
public final class Likes {

    public static final char ESCAPE = '\\';

    private Likes() {
    }

    /** "%검색어%" (trim·소문자·이스케이프). */
    public static String contains(String keyword) {
        String k = keyword.trim().toLowerCase()
                .replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
        return "%" + k + "%";
    }
}
