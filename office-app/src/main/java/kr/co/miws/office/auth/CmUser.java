package kr.co.miws.office.auth;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * 공통 사용자 마스터 {@code tb_cm_user_m} 중 로그인에 필요한 컬럼만 매핑한다.
 * 사원관리 확장 컬럼(사번·휴대폰 등)은 사원등록 슬라이스에서 추가한다.
 * 일시는 UTC로 저장한다(hibernate.jdbc.time_zone: UTC).
 */
@Entity
@Table(name = "tb_cm_user_m")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class CmUser {

    @Id
    @Column(name = "seq", insertable = false, updatable = false)
    private Long seq;

    @Column(name = "login_id", nullable = false, updatable = false, length = 20)
    private String loginId;

    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    @Column(name = "prev_password_hash")
    private String prevPasswordHash;

    @Column(name = "user_nm", nullable = false, length = 100)
    private String userNm;

    @Column(name = "dept_cd", columnDefinition = "bpchar(10)")
    private String deptCd;

    @Column(name = "pw_init_yn", nullable = false, columnDefinition = "bpchar(1)")
    private String pwInitYn;

    @Column(name = "pw_chg_dt")
    private LocalDateTime pwChgDt;

    @Column(name = "login_fail_cnt", nullable = false)
    private int loginFailCnt;

    @Column(name = "lock_yn", nullable = false, columnDefinition = "bpchar(1)")
    private String lockYn;

    @Column(name = "lock_dt")
    private LocalDateTime lockDt;

    @Column(name = "last_login_dt")
    private LocalDateTime lastLoginDt;

    @Column(name = "use_yn", nullable = false, columnDefinition = "bpchar(1)")
    private String useYn;

    @Column(name = "upd_id", nullable = false, length = 20)
    private String updId;

    @Column(name = "upd_dt", nullable = false)
    private LocalDateTime updDt;

    public boolean isLocked() {
        return "Y".equals(lockYn);
    }

    public boolean isActive() {
        return "Y".equals(useYn);
    }

    public boolean isPasswordChangeRequired() {
        return "Y".equals(pwInitYn);
    }

    /** 로그인 실패 1회 기록. 기준 횟수에 닿으면 잠근다. 잠겼으면 true. */
    boolean recordLoginFailure(int maxFailures, LocalDateTime now) {
        loginFailCnt++;
        touch(loginId, now);
        if (loginFailCnt >= maxFailures) {
            lockYn = "Y";
            lockDt = now;
            return true;
        }
        return false;
    }

    void recordLoginSuccess(LocalDateTime now) {
        loginFailCnt = 0;
        lastLoginDt = now;
        touch(loginId, now);
    }

    void changePassword(String newHash, LocalDateTime now) {
        prevPasswordHash = passwordHash;
        passwordHash = newHash;
        pwInitYn = "N";
        pwChgDt = now;
        touch(loginId, now);
    }

    /** 90일 변경 알람에서 "현재 비밀번호 유지"를 고르면 갱신한 것으로 본다(Q-115). */
    void keepPassword(LocalDateTime now) {
        pwChgDt = now;
        touch(loginId, now);
    }

    private void touch(String by, LocalDateTime now) {
        updId = by;
        updDt = now;
    }
}
