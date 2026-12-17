package kr.co.miws.office.auth;

import jakarta.persistence.LockModeType;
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
}
