package kr.co.miws.common.domain;

import jakarta.persistence.Column;
import jakarta.persistence.EntityListeners;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.MappedSuperclass;
import java.time.LocalDateTime;
import lombok.Getter;
import org.springframework.data.annotation.CreatedBy;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedBy;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

/**
 * 업무 테이블({@code _m}·{@code _d}·{@code _s}) 기본 컬럼: seq, use_yn, reg_id, reg_dt, upd_id, upd_dt
 * (db-naming-guide §5). 등록자·수정자·일시는 JPA Auditing이 채운다(현재 로그인 사용자, KST).
 * 이력({@code _h}) 테이블은 이 클래스를 상속하지 않는다.
 */
@Getter
@MappedSuperclass
@EntityListeners(AuditingEntityListener.class)
public abstract class BaseEntity {

    public static final String Y = "Y";
    public static final String N = "N";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "seq", updatable = false)
    private Long seq;

    @Column(name = "use_yn", nullable = false, length = 1)
    private String useYn = Y;

    @CreatedBy
    @Column(name = "reg_id", nullable = false, updatable = false, length = 20)
    private String regId;

    @CreatedDate
    @Column(name = "reg_dt", nullable = false, updatable = false)
    private LocalDateTime regDt;

    @LastModifiedBy
    @Column(name = "upd_id", nullable = false, length = 20)
    private String updId;

    @LastModifiedDate
    @Column(name = "upd_dt", nullable = false)
    private LocalDateTime updDt;

    /** 사용 여부 변경(논리삭제·복구). 값은 Y/N만. */
    protected void changeUseYn(String useYn) {
        this.useYn = useYn;
    }
}
