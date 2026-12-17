package kr.co.miws.homepage.inquiry;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.time.LocalDateTime;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

/**
 * 홈페이지 문의 접수 마스터(tb_hp_inquiry_m).
 *
 * <p>컬럼명이 reg_dt/upd_dt라서 {@code BaseEntity}(created_at/updated_at)를 상속하지 않고 직접 매핑한다.
 * CHAR(n) 컬럼은 bpchar 공백 패딩이 있으므로 getter에서 trim해서 돌려준다.
 * 일시 컬럼(TIMESTAMP)은 UTC 기준 LocalDateTime으로 저장한다.
 */
@Entity
@Table(name = "tb_hp_inquiry_m")
public class HpInquiry {

    public static final String GUEST_ID = "HP_GUEST";
    public static final String ST_REQ = "REQ";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "seq")
    private Long seq;

    @Column(name = "inquiry_no", nullable = false, length = 20)
    private String inquiryNo;

    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(name = "lang_tp", nullable = false, length = 10)
    private String langTp;

    @Column(name = "company_nm", length = 100)
    private String companyNm;

    @Column(name = "contact_nm", nullable = false, length = 100)
    private String contactNm;

    @Column(name = "contact_tel", nullable = false, length = 20)
    private String contactTel;

    @Column(name = "email", nullable = false, length = 100)
    private String email;

    @Column(name = "region_nm", length = 100)
    private String regionNm;

    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(name = "inquiry_tp", nullable = false, length = 10)
    private String inquiryTp;

    @Column(name = "budget_desc", length = 100)
    private String budgetDesc;

    @Column(name = "hope_desc", length = 200)
    private String hopeDesc;

    @Column(name = "inquiry_desc", nullable = false, length = 2000)
    private String inquiryDesc;

    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(name = "consent_yn", nullable = false, length = 1)
    private String consentYn;

    @Column(name = "consent_dt", nullable = false)
    private LocalDateTime consentDt;

    @Column(name = "consent_ver", length = 20)
    private String consentVer;

    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(name = "inquiry_st", nullable = false, length = 10)
    private String inquirySt;

    @Column(name = "expire_dt")
    private LocalDate expireDt;

    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(name = "pi_del_yn", nullable = false, length = 1)
    private String piDelYn;

    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(name = "use_yn", nullable = false, length = 1)
    private String useYn;

    @Column(name = "reg_id", nullable = false, length = 20, updatable = false)
    private String regId;

    @Column(name = "reg_dt", nullable = false, updatable = false)
    private LocalDateTime regDt;

    @Column(name = "upd_id", nullable = false, length = 20)
    private String updId;

    @Column(name = "upd_dt", nullable = false)
    private LocalDateTime updDt;

    protected HpInquiry() {
    }

    /** 공개 제출용 생성. 서버 결정 값(상태, 동의 일시, 등록자 등)은 여기서 채운다. */
    static HpInquiry newPublicSubmission(String inquiryNo, InquirySubmitRequest req, LocalDateTime nowUtc) {
        HpInquiry e = new HpInquiry();
        e.inquiryNo = inquiryNo;
        e.langTp = req.langTp();
        e.companyNm = req.companyNm();
        e.contactNm = req.contactNm();
        e.contactTel = req.contactTel();
        e.email = req.email();
        e.regionNm = req.regionNm();
        e.inquiryTp = req.inquiryTp();
        e.budgetDesc = req.budgetDesc();
        e.hopeDesc = req.hopeDesc();
        e.inquiryDesc = req.inquiryDesc();
        e.consentYn = "Y";
        e.consentDt = nowUtc;
        e.consentVer = req.consentVer();
        e.inquirySt = ST_REQ;
        e.expireDt = null;
        e.piDelYn = "N";
        e.useYn = "Y";
        e.regId = GUEST_ID;
        e.regDt = nowUtc;
        e.updId = GUEST_ID;
        e.updDt = nowUtc;
        return e;
    }

    private static String trim(String v) {
        return v == null ? null : v.strip();
    }

    public Long getSeq() { return seq; }
    public String getInquiryNo() { return inquiryNo; }
    public String getLangTp() { return trim(langTp); }
    public String getCompanyNm() { return companyNm; }
    public String getContactNm() { return contactNm; }
    public String getContactTel() { return contactTel; }
    public String getEmail() { return email; }
    public String getRegionNm() { return regionNm; }
    public String getInquiryTp() { return trim(inquiryTp); }
    public String getBudgetDesc() { return budgetDesc; }
    public String getHopeDesc() { return hopeDesc; }
    public String getInquiryDesc() { return inquiryDesc; }
    public String getConsentYn() { return trim(consentYn); }
    public LocalDateTime getConsentDt() { return consentDt; }
    public String getConsentVer() { return consentVer; }
    public String getInquirySt() { return trim(inquirySt); }
    public LocalDate getExpireDt() { return expireDt; }
    public String getPiDelYn() { return trim(piDelYn); }
    public String getUseYn() { return trim(useYn); }
    public String getRegId() { return regId; }
    public LocalDateTime getRegDt() { return regDt; }
    public String getUpdId() { return updId; }
    public LocalDateTime getUpdDt() { return updDt; }
}
