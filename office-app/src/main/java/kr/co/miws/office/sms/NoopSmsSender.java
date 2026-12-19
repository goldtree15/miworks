package kr.co.miws.office.sms;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/**
 * 실제 발송 수단(SENS)이 붙기 전의 기본 구현. 보내지 않고 "보냈다는 사실"만 로그에 남긴다.
 * 번호·본문은 남기지 않는다(개인정보·임시 비밀번호). {@code miworks.sms.provider=none}(기본)일 때 쓰인다({@link SmsConfig}).
 */
public class NoopSmsSender implements SmsSender {

    private static final Logger log = LoggerFactory.getLogger(NoopSmsSender.class);

    @Override
    public void send(String toTel, String text) {
        log.info("문자 발송 수단이 설정되지 않아 실제로 보내지 않았습니다(본문 {}자).", text == null ? 0 : text.length());
    }
}
