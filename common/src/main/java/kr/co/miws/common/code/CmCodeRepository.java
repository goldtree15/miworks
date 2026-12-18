package kr.co.miws.common.code;

import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CmCodeRepository extends JpaRepository<CmCode, Long> {

    Optional<CmCode> findByGroupCdAndCodeCd(String groupCd, String codeCd);

    boolean existsByGroupCdAndCodeCd(String groupCd, String codeCd);

    List<CmCode> findByGroupCd(String groupCd, Sort sort);

    List<CmCode> findByGroupCdAndUseYn(String groupCd, String useYn, Sort sort);
}
