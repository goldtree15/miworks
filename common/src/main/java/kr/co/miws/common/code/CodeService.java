package kr.co.miws.common.code;

import java.util.List;
import kr.co.miws.common.api.ApiError;
import kr.co.miws.common.api.ApiException;
import kr.co.miws.common.api.ErrorCode;
import kr.co.miws.common.api.FieldErrorCode;
import kr.co.miws.common.api.Likes;
import kr.co.miws.common.audit.AuditLogger;
import kr.co.miws.common.domain.BaseEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

/**
 * 공통코드 그룹·상세 관리. 기준 CRUD 템플릿(docs/backend-guide.md)의 예시 구현이다.
 * 물리 삭제는 하지 않는다(사용 중지 = use_yn 'N'). 등록·수정은 감사 로그를 남긴다.
 */
@Service
@Transactional(readOnly = true)
public class CodeService {

    /** 상세 코드 기본 정렬: 정렬 순서 → 코드. */
    public static final Sort CODE_SORT = Sort.by("sortOrd", "codeCd");

    private final CmCodeGroupRepository groups;
    private final CmCodeRepository codes;
    private final AuditLogger audit;

    public CodeService(CmCodeGroupRepository groups, CmCodeRepository codes, AuditLogger audit) {
        this.groups = groups;
        this.codes = codes;
        this.audit = audit;
    }

    // ---- 그룹 ----------------------------------------------------------------------------------------------------

    /**
     * @param keyword 그룹 코드·이름 부분 일치(대소문자 무시). 없으면 전체
     * @param useYn   Y/N. 없으면 전체
     */
    public Page<CmCodeGroup> searchGroups(String keyword, String useYn, Pageable pageable) {
        Specification<CmCodeGroup> spec = Specification.where(null);
        if (StringUtils.hasText(keyword)) {
            String like = Likes.contains(keyword);
            spec = spec.and((root, q, cb) -> cb.or(
                    cb.like(cb.lower(root.get("groupCd")), like, Likes.ESCAPE),
                    cb.like(cb.lower(root.get("groupNm")), like, Likes.ESCAPE)));
        }
        if (StringUtils.hasText(useYn)) {
            spec = spec.and((root, q, cb) -> cb.equal(root.get("useYn"), useYn));
        }
        return groups.findAll(spec, pageable);
    }

    public CmCodeGroup getGroup(String groupCd) {
        return groups.findByGroupCd(groupCd).orElseThrow(() -> ApiException.notFound("코드 그룹"));
    }

    @Transactional
    public CmCodeGroup createGroup(String groupCd, String groupNm, String useYn) {
        if (groups.existsByGroupCd(groupCd)) {
            throw duplicate("groupCd", "이미 등록된 그룹 코드입니다.");
        }
        CmCodeGroup group = groups.save(new CmCodeGroup(groupCd, groupNm, useYn));
        audit.logChange(AuditLogger.CREATE, CmCodeGroup.TARGET_TP, groupCd, null);
        return group;
    }

    @Transactional
    public CmCodeGroup updateGroup(String groupCd, String groupNm, String useYn) {
        CmCodeGroup group = getGroup(groupCd);
        List<String> changed = group.update(groupNm, useYn);
        if (!changed.isEmpty()) {
            groups.flush();
            audit.logChange(AuditLogger.UPDATE, CmCodeGroup.TARGET_TP, groupCd, changed);
        }
        return group;
    }

    // ---- 상세 ----------------------------------------------------------------------------------------------------

    /** 그룹에 딸린 상세 전체(관리 화면용). useYn이 있으면 그 값만. */
    public List<CmCode> listCodes(String groupCd, String useYn) {
        getGroup(groupCd);
        return StringUtils.hasText(useYn)
                ? codes.findByGroupCdAndUseYn(groupCd, useYn, CODE_SORT)
                : codes.findByGroupCd(groupCd, CODE_SORT);
    }

    /** 선택 상자용: 그룹과 코드가 모두 사용 중인 것만. 그룹이 없거나 중지면 404. */
    public List<CmCode> activeCodes(String groupCd) {
        CmCodeGroup group = getGroup(groupCd);
        if (!BaseEntity.Y.equals(group.getUseYn())) {
            throw ApiException.notFound("코드 그룹");
        }
        return codes.findByGroupCdAndUseYn(groupCd, BaseEntity.Y, CODE_SORT);
    }

    public CmCode getCode(String groupCd, String codeCd) {
        return codes.findByGroupCdAndCodeCd(groupCd, codeCd).orElseThrow(() -> ApiException.notFound("코드"));
    }

    @Transactional
    public CmCode createCode(String groupCd, String codeCd, String codeNm, String codeDesc, int sortOrd,
                             String useYn) {
        getGroup(groupCd);
        if (codes.existsByGroupCdAndCodeCd(groupCd, codeCd)) {
            throw duplicate("codeCd", "이 그룹에 이미 등록된 코드입니다.");
        }
        CmCode code = codes.save(new CmCode(groupCd, codeCd, codeNm, codeDesc, sortOrd, useYn));
        audit.logChange(AuditLogger.CREATE, CmCode.TARGET_TP, code.targetKey(), null);
        return code;
    }

    @Transactional
    public CmCode updateCode(String groupCd, String codeCd, String codeNm, String codeDesc, int sortOrd,
                             String useYn) {
        CmCode code = getCode(groupCd, codeCd);
        List<String> changed = code.update(codeNm, codeDesc, sortOrd, useYn);
        if (!changed.isEmpty()) {
            codes.flush();
            audit.logChange(AuditLogger.UPDATE, CmCode.TARGET_TP, code.targetKey(), changed);
        }
        return code;
    }

    private static ApiException duplicate(String field, String message) {
        return new ApiException(ErrorCode.DUPLICATE_KEY, message,
                List.of(ApiError.FieldError.of(field, FieldErrorCode.DUPLICATE, message)));
    }
}
