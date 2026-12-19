package kr.co.miws.homepage.inquiry;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDateTime;

/** 홈페이지 문의–첨부파일 연결(tb_hp_inquiry_file_s). */
@Entity
@Table(name = "tb_hp_inquiry_file_s")
public class HpInquiryFile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "seq")
    private Long seq;

    @Column(name = "inquiry_seq", nullable = false, updatable = false)
    private Long inquirySeq;

    @Column(name = "file_seq", nullable = false, updatable = false)
    private Long fileSeq;

    @Column(name = "sort_ord", nullable = false)
    private int sortOrd;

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

    protected HpInquiryFile() {
    }

    static HpInquiryFile publicSubmission(Long inquirySeq, Long fileSeq, int sortOrd, LocalDateTime nowKst) {
        HpInquiryFile e = new HpInquiryFile();
        e.inquirySeq = inquirySeq;
        e.fileSeq = fileSeq;
        e.sortOrd = sortOrd;
        e.useYn = "Y";
        e.regId = HpInquiry.GUEST_ID;
        e.regDt = nowKst;
        e.updId = HpInquiry.GUEST_ID;
        e.updDt = nowKst;
        return e;
    }

    public Long getSeq() { return seq; }
    public Long getInquirySeq() { return inquirySeq; }
    public Long getFileSeq() { return fileSeq; }
    public int getSortOrd() { return sortOrd; }
}
