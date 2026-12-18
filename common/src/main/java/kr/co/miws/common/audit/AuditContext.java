package kr.co.miws.common.audit;

/**
 * 현재 요청의 행위자·접속 정보. 앱(office-app)이 구현한다(로그인 세션·HTTP 요청에서 읽음).
 * 서비스는 이 값을 파라미터로 넘기지 않는다. 요청 밖(배치 등)이면 값이 null일 수 있다.
 */
public interface AuditContext {

    /** 로그인 사용자 login_id. 로그인 전이면 null. */
    String loginId();

    /** 접속 IP(45자 이내). */
    String ip();

    /** User-Agent(300자 이내). */
    String userAgent();

    /** 요청 경로(300자 이내). */
    String requestUri();

    /** 이 요청의 API가 선언한 메뉴 코드(@MenuAuth). 없으면 null. */
    String menuCd();
}
