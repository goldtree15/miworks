package kr.co.miws.common.code;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface CmCodeGroupRepository extends JpaRepository<CmCodeGroup, Long>, JpaSpecificationExecutor<CmCodeGroup> {

    Optional<CmCodeGroup> findByGroupCd(String groupCd);

    boolean existsByGroupCd(String groupCd);
}
