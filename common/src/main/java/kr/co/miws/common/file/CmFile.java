package kr.co.miws.common.file;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDateTime;

/**
 * 첨부파일 메타 마스터(tb_cm_file_m). 파일 내용은 {@link FileStorage}에 있다.
 * 일시는 KST 벽시계 시각(db-naming-rules §2.7).
 */
@Entity
@Table(name = "tb_cm_file_m")
public class CmFile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "seq")
    private Long seq;

    @Column(name = "file_key", nullable = false, length = 50, updatable = false)
    private String fileKey;

    @Column(name = "file_nm", length = 200)
    private String fileNm;

    @Column(name = "file_ext", nullable = false, length = 10)
    private String fileExt;

    @Column(name = "file_size", nullable = false)
    private long fileSize;

    @Column(name = "file_hash", nullable = false, length = 255)
    private String fileHash;

    @Column(name = "file_path", nullable = false, length = 300)
    private String filePath;

    @Column(name = "del_yn", nullable = false, length = 1)
    private String delYn;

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

    protected CmFile() {
    }

    static CmFile of(StoredFile f, String loginId, LocalDateTime nowKst) {
        CmFile e = new CmFile();
        e.fileKey = f.fileKey();
        e.fileNm = f.fileNm();
        e.fileExt = f.type().ext();
        e.fileSize = f.fileSize();
        e.fileHash = f.fileHash();
        e.filePath = f.filePath();
        e.delYn = "N";
        e.useYn = "Y";
        e.regId = loginId;
        e.regDt = nowKst;
        e.updId = loginId;
        e.updDt = nowKst;
        return e;
    }

    public Long getSeq() { return seq; }
    public String getFileKey() { return fileKey; }
    public String getFileNm() { return fileNm; }
    public String getFileExt() { return fileExt; }
    public long getFileSize() { return fileSize; }
    public String getFileHash() { return fileHash; }
    public String getFilePath() { return filePath; }
    public String getDelYn() { return delYn; }
    public String getUseYn() { return useYn; }
    public String getRegId() { return regId; }
    public LocalDateTime getRegDt() { return regDt; }
    public String getUpdId() { return updId; }
    public LocalDateTime getUpdDt() { return updDt; }
}
