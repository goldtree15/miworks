package kr.co.miws.homepage.inquiry;

import java.util.ArrayList;
import java.util.List;
import kr.co.miws.common.api.ApiError;
import kr.co.miws.common.api.FieldErrorCode;
import kr.co.miws.common.file.AttachmentCheck;
import kr.co.miws.common.file.AttachmentType;
import kr.co.miws.common.file.FileService;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

/**
 * 문의 첨부 검사: 개수 → 빈 파일·크기 합계 → 형식(확장자 + 내용). 오류는 필드 {@code files} 하나로 돌려준다(필드당 하나).
 */
@Component
public class InquiryAttachments {

    static final String FIELD = "files";

    private final FileService fileService;
    private final InquiryProperties props;

    public InquiryAttachments(FileService fileService, InquiryProperties props) {
        this.fileService = fileService;
        this.props = props;
    }

    /** 이름 없는 빈 파트(파일을 고르지 않은 input)는 뺀다. */
    static List<MultipartFile> present(List<MultipartFile> files) {
        if (files == null) {
            return List.of();
        }
        return files.stream()
                .filter(f -> f != null && !(f.isEmpty() && (f.getOriginalFilename() == null || f.getOriginalFilename().isEmpty())))
                .toList();
    }

    /**
     * 통과하면 파일 순서대로 형식 목록을, 실패하면 오류를 {@code errors}에 더하고 null을 돌려준다.
     */
    List<AttachmentType> check(List<MultipartFile> files, List<ApiError.FieldError> errors) {
        InquiryProperties.Attachment limit = props.attachment();
        if (files.size() > limit.maxCount()) {
            errors.add(ApiError.FieldError.of(FIELD, FieldErrorCode.TOO_MANY_FILES,
                    "첨부파일은 " + limit.maxCount() + "개까지 올릴 수 있습니다."));
            return null;
        }
        long total = 0;
        for (MultipartFile f : files) {
            if (f.isEmpty()) {
                errors.add(ApiError.FieldError.of(FIELD, FieldErrorCode.FILE_TOO_LARGE, "빈 파일은 올릴 수 없습니다."));
                return null;
            }
            total += f.getSize();
        }
        if (total > limit.maxTotalSize().toBytes()) {
            errors.add(ApiError.FieldError.of(FIELD, FieldErrorCode.FILE_TOO_LARGE,
                    "첨부파일은 합계 " + limit.maxTotalSize().toMegabytes() + "MB까지 올릴 수 있습니다."));
            return null;
        }
        List<AttachmentType> types = new ArrayList<>();
        for (MultipartFile f : files) {
            AttachmentCheck c = fileService.check(f);
            if (!c.ok()) {
                errors.add(ApiError.FieldError.of(FIELD, FieldErrorCode.FILE_TYPE_NOT_ALLOWED,
                        "pdf, jpg, png, 오피스(doc·xls·ppt), 한글(hwp) 파일만 올릴 수 있습니다."));
                return null;
            }
            types.add(c.type());
        }
        return types;
    }
}
