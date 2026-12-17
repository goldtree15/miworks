package kr.co.miws.homepage.inquiry;

/**
 * 문의가 저장되면 발행하는 이벤트(확장 지점).
 *
 * <p>현재 리스너는 없다. 대표 메일 알림 등은 메일 호스팅·수신 주소가 확정된 뒤
 * {@code @TransactionalEventListener(phase = AFTER_COMMIT)}로 붙인다.
 * 개인정보는 싣지 않고 seq/접수번호만 전달한다(리스너가 필요하면 DB에서 다시 읽는다).
 */
public record InquirySubmittedEvent(Long seq, String inquiryNo) {
}
