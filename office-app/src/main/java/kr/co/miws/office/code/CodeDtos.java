package kr.co.miws.office.code;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;
import kr.co.miws.common.api.PageQuery;
import kr.co.miws.common.code.CmCode;
import kr.co.miws.common.code.CmCodeGroup;
import kr.co.miws.office.web.YnCode;

/**
 * 공통코드 API 요청·응답. JSON 필드 이름은 DB 컬럼의 camelCase, 여부 값은 "Y"/"N", 일시는 +09:00.
 * 계약: docs/api/office-code.openapi.yaml
 */
final class CodeDtos {

    /** 코드 값 형식: 대문자로 시작, 대문자·숫자·밑줄, 20자 이내(db-naming-guide §7). */
    static final String CODE_PATTERN = "^[A-Z0-9][A-Z0-9_]{0,19}$";

    private CodeDtos() {
    }

    // ---- 그룹 ----

    record CodeGroupSearch(
            @Size(max = 50) String keyword,
            @YnCode String useYn,
            Integer page,
            Integer size,
            String sort) {

        PageQuery pageQuery() {
            return new PageQuery(page, size, sort);
        }
    }

    record CodeGroupCreateRequest(
            @NotBlank @Pattern(regexp = CODE_PATTERN, message = "대문자·숫자·밑줄 20자 이내여야 합니다.") String groupCd,
            @NotBlank @Size(max = 50) String groupNm,
            @NotNull @YnCode String useYn) {
    }

    record CodeGroupUpdateRequest(
            @NotBlank @Size(max = 50) String groupNm,
            @NotNull @YnCode String useYn) {
    }

    record CodeGroupResponse(String groupCd, String groupNm, String useYn,
                             String regId, LocalDateTime regDt, String updId, LocalDateTime updDt) {

        static CodeGroupResponse from(CmCodeGroup g) {
            return new CodeGroupResponse(g.getGroupCd(), g.getGroupNm(), g.getUseYn(),
                    g.getRegId(), g.getRegDt(), g.getUpdId(), g.getUpdDt());
        }
    }

    // ---- 상세 ----

    record CodeListQuery(@YnCode String useYn) {
    }

    record CodeCreateRequest(
            @NotBlank @Pattern(regexp = CODE_PATTERN, message = "대문자·숫자·밑줄 20자 이내여야 합니다.") String codeCd,
            @NotBlank @Size(max = 50) String codeNm,
            @Size(max = 1000) String codeDesc,
            @NotNull @PositiveOrZero @Max(999999) Integer sortOrd,
            @NotNull @YnCode String useYn) {
    }

    record CodeUpdateRequest(
            @NotBlank @Size(max = 50) String codeNm,
            @Size(max = 1000) String codeDesc,
            @NotNull @PositiveOrZero @Max(999999) Integer sortOrd,
            @NotNull @YnCode String useYn) {
    }

    record CodeResponse(String groupCd, String codeCd, String codeNm, String codeDesc, int sortOrd, String useYn,
                        String regId, LocalDateTime regDt, String updId, LocalDateTime updDt) {

        static CodeResponse from(CmCode c) {
            return new CodeResponse(c.getGroupCd(), c.getCodeCd(), c.getCodeNm(), c.getCodeDesc(), c.getSortOrd(),
                    c.getUseYn(), c.getRegId(), c.getRegDt(), c.getUpdId(), c.getUpdDt());
        }
    }

    /** 선택 상자용 최소 항목. */
    record CodeOption(String codeCd, String codeNm) {

        static CodeOption from(CmCode c) {
            return new CodeOption(c.getCodeCd(), c.getCodeNm());
        }
    }
}
