package kr.co.miws.office.code;

import jakarta.validation.Valid;
import java.util.Map;
import kr.co.miws.common.api.ListResponse;
import kr.co.miws.common.api.PageResponse;
import kr.co.miws.common.code.CodeService;
import kr.co.miws.office.code.CodeDtos.CodeCreateRequest;
import kr.co.miws.office.code.CodeDtos.CodeGroupCreateRequest;
import kr.co.miws.office.code.CodeDtos.CodeGroupResponse;
import kr.co.miws.office.code.CodeDtos.CodeGroupSearch;
import kr.co.miws.office.code.CodeDtos.CodeGroupUpdateRequest;
import kr.co.miws.office.code.CodeDtos.CodeListQuery;
import kr.co.miws.office.code.CodeDtos.CodeOption;
import kr.co.miws.office.code.CodeDtos.CodeResponse;
import kr.co.miws.office.code.CodeDtos.CodeUpdateRequest;
import kr.co.miws.office.permission.LoginOnly;
import kr.co.miws.office.permission.MenuAction;
import kr.co.miws.office.permission.MenuAuth;
import kr.co.miws.office.permission.Menus;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * 공통코드 관리 API(기준 CRUD 템플릿). 컨트롤러는 요청 검증·권한 선언·DTO 변환만 하고 규칙은 서비스에 둔다.
 * 계약: docs/api/office-code.openapi.yaml
 */
@RestController
public class CodeController {

    /** 그룹 목록 정렬 허용 필드(JSON 필드 → 엔티티 속성). */
    private static final Map<String, String> GROUP_SORTS = Map.of(
            "groupCd", "groupCd", "groupNm", "groupNm", "useYn", "useYn", "updDt", "updDt");
    private static final Sort GROUP_DEFAULT_SORT = Sort.by("groupCd");

    private final CodeService codeService;

    public CodeController(CodeService codeService) {
        this.codeService = codeService;
    }

    // ---- 그룹 ----

    @MenuAuth(menu = Menus.CM_CODE, action = MenuAction.READ)
    @GetMapping("/api/code-groups")
    public PageResponse<CodeGroupResponse> searchGroups(@Valid CodeGroupSearch search) {
        return PageResponse.of(codeService.searchGroups(search.keyword(), search.useYn(),
                search.pageQuery().toPageable(GROUP_SORTS, GROUP_DEFAULT_SORT)), CodeGroupResponse::from);
    }

    @MenuAuth(menu = Menus.CM_CODE, action = MenuAction.READ)
    @GetMapping("/api/code-groups/{groupCd}")
    public CodeGroupResponse getGroup(@PathVariable String groupCd) {
        return CodeGroupResponse.from(codeService.getGroup(groupCd));
    }

    @MenuAuth(menu = Menus.CM_CODE, action = MenuAction.CREATE)
    @PostMapping("/api/code-groups")
    @ResponseStatus(HttpStatus.CREATED)
    public CodeGroupResponse createGroup(@Valid @RequestBody CodeGroupCreateRequest body) {
        return CodeGroupResponse.from(codeService.createGroup(body.groupCd(), body.groupNm(), body.useYn()));
    }

    @MenuAuth(menu = Menus.CM_CODE, action = MenuAction.UPDATE)
    @PutMapping("/api/code-groups/{groupCd}")
    public CodeGroupResponse updateGroup(@PathVariable String groupCd,
                                         @Valid @RequestBody CodeGroupUpdateRequest body) {
        return CodeGroupResponse.from(codeService.updateGroup(groupCd, body.groupNm(), body.useYn()));
    }

    // ---- 상세 ----

    @MenuAuth(menu = Menus.CM_CODE, action = MenuAction.READ)
    @GetMapping("/api/code-groups/{groupCd}/codes")
    public ListResponse<CodeResponse> listCodes(@PathVariable String groupCd, @Valid CodeListQuery query) {
        return ListResponse.of(codeService.listCodes(groupCd, query.useYn()).stream()
                .map(CodeResponse::from).toList());
    }

    @MenuAuth(menu = Menus.CM_CODE, action = MenuAction.READ)
    @GetMapping("/api/code-groups/{groupCd}/codes/{codeCd}")
    public CodeResponse getCode(@PathVariable String groupCd, @PathVariable String codeCd) {
        return CodeResponse.from(codeService.getCode(groupCd, codeCd));
    }

    @MenuAuth(menu = Menus.CM_CODE, action = MenuAction.CREATE)
    @PostMapping("/api/code-groups/{groupCd}/codes")
    @ResponseStatus(HttpStatus.CREATED)
    public CodeResponse createCode(@PathVariable String groupCd, @Valid @RequestBody CodeCreateRequest body) {
        return CodeResponse.from(codeService.createCode(groupCd, body.codeCd(), body.codeNm(), body.codeDesc(),
                body.sortOrd(), body.useYn()));
    }

    @MenuAuth(menu = Menus.CM_CODE, action = MenuAction.UPDATE)
    @PutMapping("/api/code-groups/{groupCd}/codes/{codeCd}")
    public CodeResponse updateCode(@PathVariable String groupCd, @PathVariable String codeCd,
                                   @Valid @RequestBody CodeUpdateRequest body) {
        return CodeResponse.from(codeService.updateCode(groupCd, codeCd, body.codeNm(), body.codeDesc(),
                body.sortOrd(), body.useYn()));
    }

    // ---- 화면 공용(선택 상자) ----

    /** 사용 중인 코드만. 로그인한 누구나(코드 값은 개인정보·업무 데이터가 아니다). */
    @LoginOnly
    @GetMapping("/api/codes/{groupCd}")
    public ListResponse<CodeOption> options(@PathVariable String groupCd) {
        return ListResponse.of(codeService.activeCodes(groupCd).stream().map(CodeOption::from).toList());
    }
}
