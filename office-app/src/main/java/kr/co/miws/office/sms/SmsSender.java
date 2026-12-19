package kr.co.miws.office.sms;

/**
 * 문자(SMS) 발송. 실제 수단은 네이버 클라우드 SENS로 정했다(2026-12-19). 발신번호 등록 후 SENS 구현을 붙이고,
 * 그 전까지는 {@link NoopSmsSender}가 쓰인다(실제 발송 없음).
 *
 * <p>구현은 받는 번호와 본문(임시 비밀번호·ID)을 로그에 남기지 않는다.
 */
public interface SmsSender {

    /**
     * @param toTel 받는 휴대전화 번호(숫자만)
     * @param text  본문(한글 45자 이내 권장, 넘으면 LMS)
     * @throws SmsSendException 발송 실패
     */
    void send(String toTel, String text);
}
