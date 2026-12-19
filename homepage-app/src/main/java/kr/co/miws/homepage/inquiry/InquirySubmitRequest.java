package kr.co.miws.homepage.inquiry;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * POST /api/public/inquiries 요청 본문.
 *
 * <p>검증은 {@link #normalized()}(trim, 빈 문자열→null) 결과에 대해 수행한다.
 * {@code website}는 허니팟 필드로, 사람이 쓰는 화면에서는 숨겨 두고 항상 비워 보낸다.
 */
public record InquirySubmitRequest(
        @NotBlank String langTp,
        @Size(max = 100) String companyNm,
        @NotBlank @Size(max = 100) String contactNm,
        @NotBlank @Size(max = 20) @Pattern(regexp = "^[0-9+\\-() ]*[0-9][0-9+\\-() ]*$") String contactTel,
        @NotBlank @Size(max = 254) @Email(regexp = "^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$") String email,
        @Size(max = 100) String regionNm,
        @NotBlank String inquiryTp,
        @Size(max = 1000) String budgetDesc,
        @Size(max = 1000) String hopeDesc,
        @NotBlank @Size(max = 4000) String inquiryCont,
        @NotBlank String consentYn,
        @Size(max = 20) String consentVer,
        String website
) {

    public InquirySubmitRequest normalized() {
        return new InquirySubmitRequest(
                clean(langTp), clean(companyNm), clean(contactNm), clean(contactTel), clean(email),
                clean(regionNm), clean(inquiryTp), clean(budgetDesc), clean(hopeDesc), clean(inquiryCont),
                clean(consentYn), clean(consentVer), clean(website));
    }

    public boolean honeypotFilled() {
        return website != null && !website.isBlank();
    }

    private static String clean(String v) {
        if (v == null) {
            return null;
        }
        String s = v.strip();
        return s.isEmpty() ? null : s;
    }
}
