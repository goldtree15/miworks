package kr.co.miws.office.auth;

import jakarta.servlet.http.HttpServletRequest;

/**
 * 감사 로그용 요청 정보. IP는 접속 IP(remoteAddr)를 쓴다.
 * 네이버 클라우드 로드밸런서 뒤에서는 X-Forwarded-For 처리가 필요하다(미확정, 인프라 확정 후).
 */
public record ClientInfo(String ip, String userAgent, String uri) {

    public static ClientInfo from(HttpServletRequest req) {
        return new ClientInfo(
                cut(req.getRemoteAddr(), 45),
                cut(req.getHeader("User-Agent"), 300),
                cut(req.getRequestURI(), 300));
    }

    static String cut(String s, int max) {
        if (s == null) {
            return null;
        }
        return s.length() <= max ? s : s.substring(0, max);
    }
}
