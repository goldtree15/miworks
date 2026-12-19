package kr.co.miws.office.sms;

/** 문자 발송 실패. 메시지에 번호·본문을 넣지 않는다. */
public class SmsSendException extends RuntimeException {

    public SmsSendException(String message, Throwable cause) {
        super(message, cause);
    }
}
