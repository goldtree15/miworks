package kr.co.miws.homepage.inquiry;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface HpInquiryRepository extends JpaRepository<HpInquiry, Long> {

    Optional<HpInquiry> findByInquiryNo(String inquiryNo);
}
