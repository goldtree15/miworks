package kr.co.miws.common.api;

import java.util.Map;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

/**
 * 목록 요청 공통 파라미터: {@code page}(1부터, 기본 1), {@code size}(기본 20, 최대 100),
 * {@code sort}({@code 필드,asc|desc} 한 개). 정렬 필드는 응답 JSON 필드 이름으로 받고,
 * 기능마다 허용 목록(JSON 필드 → 엔티티 속성)을 둔다. 허용 목록 밖이면 400.
 * 같은 값끼리의 순서는 기능의 기본 정렬을 뒤에 붙여 항상 일정하게 한다.
 */
public record PageQuery(Integer page, Integer size, String sort) {

    public static final int DEFAULT_SIZE = 20;
    public static final int MAX_SIZE = 100;

    /**
     * @param sortable    허용 정렬 필드(JSON 필드 → 엔티티 속성)
     * @param defaultSort sort가 없을 때 쓸 정렬
     */
    public Pageable toPageable(Map<String, String> sortable, Sort defaultSort) {
        int p = page == null ? 1 : page;
        int s = size == null ? DEFAULT_SIZE : size;
        if (p < 1) {
            throw ApiException.field("page", FieldErrorCode.OUT_OF_RANGE, "page는 1 이상이어야 합니다.");
        }
        if (s < 1 || s > MAX_SIZE) {
            throw ApiException.field("size", FieldErrorCode.OUT_OF_RANGE, "size는 1~" + MAX_SIZE + " 사이여야 합니다.");
        }
        return PageRequest.of(p - 1, s, toSort(sortable, defaultSort));
    }

    private Sort toSort(Map<String, String> sortable, Sort defaultSort) {
        if (sort == null || sort.isBlank()) {
            return defaultSort;
        }
        String[] parts = sort.split(",");
        String property = sortable.get(parts[0].trim());
        String dir = parts.length > 1 ? parts[1].trim().toLowerCase() : "asc";
        if (property == null || parts.length > 2 || !(dir.equals("asc") || dir.equals("desc"))) {
            throw ApiException.field("sort", FieldErrorCode.INVALID_FORMAT,
                    "정렬 값이 올바르지 않습니다. 허용 필드: " + String.join(", ", sortable.keySet()));
        }
        Sort.Order first = dir.equals("asc") ? Sort.Order.asc(property) : Sort.Order.desc(property);
        return Sort.by(first).and(defaultSort);
    }
}
