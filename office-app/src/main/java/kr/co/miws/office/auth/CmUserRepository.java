package kr.co.miws.office.auth;

import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CmUserRepository extends JpaRepository<CmUser, Long> {

    /** 실패 횟수 증가가 동시 요청에서 누락되지 않도록 행 잠금으로 읽는다. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select u from CmUser u where u.loginId = :loginId")
    Optional<CmUser> findByLoginIdForUpdate(@Param("loginId") String loginId);

    /** ID 찾기: 이름 + 사번이 일치하고 휴대전화가 등록된 사용 중 계정. */
    @Query("select u from CmUser u where u.userNm = :userNm and u.empNo = :empNo"
            + " and u.useYn = 'Y' and u.mobileTel is not null order by u.loginId")
    List<CmUser> findForIdFindByEmpNo(@Param("userNm") String userNm, @Param("empNo") String empNo);

    /** ID 찾기: 이름 + 휴대전화가 일치하는 사용 중 계정. */
    @Query("select u from CmUser u where u.userNm = :userNm and u.mobileTel = :mobileTel"
            + " and u.useYn = 'Y' order by u.loginId")
    List<CmUser> findForIdFindByMobileTel(@Param("userNm") String userNm, @Param("mobileTel") String mobileTel);
}
