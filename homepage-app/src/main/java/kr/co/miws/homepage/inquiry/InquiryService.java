package kr.co.miws.homepage.inquiry;

import kr.co.miws.common.api.ApiError;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validator;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.lang.annotation.Annotation;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Set;
import java.util.concurrent.ThreadLocalRandom;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * 홈페이지 문의 접수. 로그에는 접수번호만 남기고 개인정보(이름·연락처·이메일·본문)는 남기지 않는다.
 */
@Service
public class InquiryService {

    static final ZoneId SEOUL = ZoneId.of("Asia/Seoul");
    private static final Logger log = LoggerFactory.getLogger(InquiryService.class);

    private final HpInquiryRepository repository;
    private final InquiryNoGenerator noGenerator;
    private final InquiryCodeChecker codeChecker;
    private final Validator validator;
    private final ApplicationEventPublisher events;
    private final Clock clock;

    public InquiryService(HpInquiryRepository repository, InquiryNoGenerator noGenerator,
            InquiryCodeChecker codeChecker, Validator validator, ApplicationEventPublisher events, Clock clock) {
        this.repository = repository;
        this.noGenerator = noGenerator;
        this.codeChecker = codeChecker;
        this.validator = validator;
        this.events = events;
        this.clock = clock;
    }

    /**
     * 허니팟이 채워져 있으면 저장하지 않고 가짜 성공을 돌려준다.
     * 그 외에는 검증 후 저장한다(검증 실패 시 {@link InquiryValidationException}).
     */
    @Transactional
    public InquirySubmitResponse submit(InquirySubmitRequest raw) {
        Instant now = clock.instant();
        if (raw.honeypotFilled()) {
            log.info("문의 허니팟 감지: 저장하지 않음");
            return new InquirySubmitResponse(fakeInquiryNo(now), now.atZone(SEOUL).toOffsetDateTime());
        }

        InquirySubmitRequest req = raw.normalized();
        validate(req);

        String inquiryNo = noGenerator.next(now.atZone(SEOUL).toLocalDate());
        HpInquiry saved = repository.save(
                HpInquiry.newPublicSubmission(inquiryNo, req, LocalDateTime.ofInstant(now, SEOUL)));
        events.publishEvent(new InquirySubmittedEvent(saved.getSeq(), inquiryNo));
        log.info("문의 접수 완료 inquiryNo={}", inquiryNo);
        OffsetDateTime receivedAt = now.atZone(SEOUL).toOffsetDateTime();
        return new InquirySubmitResponse(inquiryNo, receivedAt);
    }

    private void validate(InquirySubmitRequest req) {
        List<ApiError.FieldError> errors = new ArrayList<>();
        Set<String> failed = new java.util.HashSet<>();
        Set<ConstraintViolation<InquirySubmitRequest>> violations = validator.validate(req);
        violations.stream()
                .sorted(Comparator.comparing((ConstraintViolation<InquirySubmitRequest> v) -> v.getPropertyPath().toString())
                        .thenComparing(v -> priority(v.getConstraintDescriptor().getAnnotation())))
                .forEach(v -> {
                    String field = v.getPropertyPath().toString();
                    if (failed.add(field)) {
                        errors.add(toFieldError(field, v.getConstraintDescriptor().getAnnotation()));
                    }
                });

        if (!failed.contains("langTp") && !codeChecker.isActive(InquiryCodeChecker.LANG_TP, req.langTp())) {
            errors.add(new ApiError.FieldError("langTp", "INVALID_CODE", "허용되지 않는 언어 코드입니다."));
        }
        if (!failed.contains("inquiryTp") && !codeChecker.isActive(InquiryCodeChecker.INQ_TP, req.inquiryTp())) {
            errors.add(new ApiError.FieldError("inquiryTp", "INVALID_CODE", "허용되지 않는 문의 유형입니다."));
        }
        if (!failed.contains("consentYn") && !"Y".equals(req.consentYn())) {
            errors.add(new ApiError.FieldError("consentYn", "CONSENT_REQUIRED", "개인정보 수집·이용에 동의해야 합니다."));
        }
        if (!errors.isEmpty()) {
            throw new InquiryValidationException(errors);
        }
    }

    private static int priority(Annotation a) {
        if (a instanceof NotBlank) {
            return 0;
        }
        if (a instanceof Size) {
            return 1;
        }
        return 2;
    }

    private static ApiError.FieldError toFieldError(String field, Annotation a) {
        if (a instanceof NotBlank) {
            return new ApiError.FieldError(field, "REQUIRED", "필수 입력 항목입니다.");
        }
        if (a instanceof Size s) {
            return new ApiError.FieldError(field, "TOO_LONG", s.max() + "자 이하로 입력해 주세요.");
        }
        if (a instanceof Email || a instanceof Pattern) {
            return new ApiError.FieldError(field, "INVALID_FORMAT", "형식이 올바르지 않습니다.");
        }
        return new ApiError.FieldError(field, "INVALID_FORMAT", "입력 값이 올바르지 않습니다.");
    }

    private static String fakeInquiryNo(Instant now) {
        return InquiryNoGenerator.format(now.atZone(SEOUL).toLocalDate(),
                ThreadLocalRandom.current().nextInt(1, 10000));
    }
}
