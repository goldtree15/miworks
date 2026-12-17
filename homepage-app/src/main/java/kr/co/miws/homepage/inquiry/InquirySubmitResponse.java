package kr.co.miws.homepage.inquiry;

import java.time.OffsetDateTime;

/** 201 응답. 개인정보는 되돌려 주지 않는다. */
public record InquirySubmitResponse(String inquiryNo, OffsetDateTime receivedAt) {
}
