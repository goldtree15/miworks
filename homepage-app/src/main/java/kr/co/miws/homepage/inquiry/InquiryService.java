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
import kr.co.miws.common.file.AttachmentType;
import kr.co.miws.common.file.CmFile;
import kr.co.miws.common.file.FileService;
import kr.co.miws.common.file.StoredFile;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.multipart.MultipartFile;

/**
 * 홈페이지 문의 접수. 로그에는 접수번호만 남기고 개인정보(이름·연락처·이메일·본문)는 남기지 않는다.
 */
@Service
public class InquiryService {

    static final ZoneId SEOUL = ZoneId.of("Asia/Seoul");
    private static final Logger log = LoggerFactory.getLogger(InquiryService.class);

    /** 저장소 안 문의 첨부 폴더. 경로: hp/inquiry/yyyy/MM/{file_key} */
    static final String FILE_DIR = "hp/inquiry";

    private final HpInquiryRepository repository;
    private final HpInquiryFileRepository fileLinkRepository;
    private final InquiryNoGenerator noGenerator;
    private final InquiryCodeChecker codeChecker;
    private final InquiryAttachments attachments;
    private final FileService fileService;
    private final Validator validator;
    private final ApplicationEventPublisher events;
    private final TransactionTemplate tx;
    private final Clock clock;

    public InquiryService(HpInquiryRepository repository, HpInquiryFileRepository fileLinkRepository,
            InquiryNoGenerator noGenerator, InquiryCodeChecker codeChecker, InquiryAttachments attachments,
            FileService fileService, Validator validator, ApplicationEventPublisher events, TransactionTemplate tx,
            Clock clock) {
        this.repository = repository;
        this.fileLinkRepository = fileLinkRepository;
        this.noGenerator = noGenerator;
        this.codeChecker = codeChecker;
        this.attachments = attachments;
        this.fileService = fileService;
        this.validator = validator;
        this.events = events;
        this.tx = tx;
        this.clock = clock;
    }

    /** 첨부 없는 제출(JSON). */
    public InquirySubmitResponse submit(InquirySubmitRequest raw) {
        return submit(raw, List.of());
    }

    /**
     * 허니팟이 채워져 있으면 파일까지 저장하지 않고 가짜 성공을 돌려준다.
     * 그 외에는 입력·첨부를 검증하고(실패 시 {@link InquiryValidationException}), 첨부를 저장소에 쓴 뒤
     * 문의·파일 메타·연결을 한 트랜잭션으로 저장한다. 트랜잭션이 실패하면 저장소에 쓴 파일을 지운다.
     */
    public InquirySubmitResponse submit(InquirySubmitRequest raw, List<MultipartFile> rawFiles) {
        Instant now = clock.instant();
        if (raw.honeypotFilled()) {
            log.info("문의 허니팟 감지: 저장하지 않음");
            return new InquirySubmitResponse(fakeInquiryNo(now), now.atZone(SEOUL).toOffsetDateTime());
        }

        InquirySubmitRequest req = raw.normalized();
        List<MultipartFile> files = InquiryAttachments.present(rawFiles);
        List<AttachmentType> types = validate(req, files);

        LocalDateTime nowKst = LocalDateTime.ofInstant(now, SEOUL);
        List<StoredFile> stored = files.isEmpty() ? List.of() : fileService.store(FILE_DIR, files, types, nowKst);
        String inquiryNo;
        try {
            inquiryNo = tx.execute(status -> save(req, stored, now, nowKst));
        } catch (RuntimeException e) {
            fileService.discard(stored);
            throw e;
        }
        log.info("문의 접수 완료 inquiryNo={} files={}", inquiryNo, stored.size());
        OffsetDateTime receivedAt = now.atZone(SEOUL).toOffsetDateTime();
        return new InquirySubmitResponse(inquiryNo, receivedAt);
    }

    private String save(InquirySubmitRequest req, List<StoredFile> stored, Instant now, LocalDateTime nowKst) {
        String inquiryNo = noGenerator.next(now.atZone(SEOUL).toLocalDate());
        HpInquiry saved = repository.save(HpInquiry.newPublicSubmission(inquiryNo, req, nowKst));
        for (int i = 0; i < stored.size(); i++) {
            CmFile file = fileService.save(stored.get(i), HpInquiry.GUEST_ID, nowKst);
            fileLinkRepository.save(HpInquiryFile.publicSubmission(saved.getSeq(), file.getSeq(), i, nowKst));
        }
        events.publishEvent(new InquirySubmittedEvent(saved.getSeq(), inquiryNo));
        return inquiryNo;
    }

    private List<AttachmentType> validate(InquirySubmitRequest req, List<MultipartFile> files) {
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
        List<AttachmentType> types = attachments.check(files, errors);
        if (!errors.isEmpty()) {
            throw new InquiryValidationException(errors);
        }
        return types;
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
