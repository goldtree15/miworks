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
 * 사번·휴대전화는 ID·비밀번호 찾기용으로 table/V11에서 추가했다. 그 밖의 사원관리 확장 컬럼은 사원등록 슬라이스에서 추가한다.
 * 일시는 KST(Asia/Seoul) 벽시계 시각으로 저장한다(hibernate.jdbc.time_zone: Asia/Seoul).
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

    @Column(name = "dept_cd", length = 20)
    private String deptCd;

    @Column(name = "emp_no", length = 20)
    private String empNo;

    /** 개인정보(민감). 로그·응답·감사 로그에 넣지 않는다. */
    @Column(name = "mobile_tel", length = 20)
    private String mobileTel;

    @Column(name = "temp_password_hash")
    private String tempPasswordHash;

    @Column(name = "temp_password_expire_dt")
    private LocalDateTime tempPasswordExpireDt;

    @Column(name = "pw_init_yn", nullable = false, length = 1)
    private String pwInitYn;

    @Column(name = "pw_chg_dt")
    private LocalDateTime pwChgDt;

    @Column(name = "login_fail_cnt", nullable = false)
    private int loginFailCnt;

    @Column(name = "lock_yn", nullable = false, length = 1)
    private String lockYn;

    @Column(name = "lock_dt")
    private LocalDateTime lockDt;

    @Column(name = "last_login_dt")
    private LocalDateTime lastLoginDt;

    @Column(name = "use_yn", nullable = false, length = 1)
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

    /** 기존 비밀번호로 로그인 성공. 기억해 냈으므로 발급해 둔 임시 비밀번호는 지운다. */
    void recordLoginSuccess(LocalDateTime now) {
        loginFailCnt = 0;
        lastLoginDt = now;
        clearTempPassword();
        touch(loginId, now);
    }

    public boolean hasMobileTel() {
        return mobileTel != null && !mobileTel.isBlank();
    }

    /** 유효한(만료 전) 임시 비밀번호 해시. 없으면 null. */
    String validTempPasswordHash(LocalDateTime now) {
        return tempPasswordHash != null && tempPasswordExpireDt != null && now.isBefore(tempPasswordExpireDt)
                ? tempPasswordHash : null;
    }

    /** 비밀번호 찾기: 임시 비밀번호 발급. 기존 비밀번호·잠금은 건드리지 않는다(남의 요청으로 본인이 막히지 않게). */
    void issueTempPassword(String tempHash, LocalDateTime expireDt, LocalDateTime now) {
        tempPasswordHash = tempHash;
        tempPasswordExpireDt = expireDt;
        touch(ANONYMOUS, now);
    }

    /**
     * 임시 비밀번호로 로그인 성공: 잠금을 풀고(REQ-CM-006 본인 재설정) 비밀번호 변경을 강제한다.
     * 임시 비밀번호는 변경 화면에서 현재 비밀번호로 쓰도록 남겨 두고, 만료를 세션 유휴 시간만큼 늘린다.
     */
    void recordTempPasswordLogin(LocalDateTime expireDt, LocalDateTime now) {
        loginFailCnt = 0;
        lockYn = "N";
        lockDt = null;
        pwInitYn = "Y";
        lastLoginDt = now;
        tempPasswordExpireDt = expireDt;
        touch(loginId, now);
    }

    /** 새 비밀번호로 변경. 직전 비밀번호는 임시 비밀번호가 아니라 기존 비밀번호로 남긴다. */
    void changePassword(String newHash, LocalDateTime now) {
        prevPasswordHash = passwordHash;
        passwordHash = newHash;
        pwInitYn = "N";
        pwChgDt = now;
        clearTempPassword();
        touch(loginId, now);
    }

    private void clearTempPassword() {
        tempPasswordHash = null;
        tempPasswordExpireDt = null;
    }

    /** 로그인 전 행위의 수정자(감사 로그 reg_id ANONYMOUS와 같은 값). */
    private static final String ANONYMOUS = "ANONYMOUS";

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
