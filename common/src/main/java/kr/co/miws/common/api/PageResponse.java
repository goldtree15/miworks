package kr.co.miws.common.api;

import java.util.List;
import java.util.function.Function;
import org.springframework.data.domain.Page;

/**
 * 페이징 목록 응답: {@code { items, page, size, totalCount, totalPages }}. {@code page}는 1부터.
 * 독립 목록(마스터 {@code _m} 등)에 쓴다. 마스터에 딸린 상세 목록은 {@link ListResponse}.
 */
public record PageResponse<T>(List<T> items, int page, int size, long totalCount, int totalPages) {

    public static <E, T> PageResponse<T> of(Page<E> page, Function<E, T> mapper) {
        return new PageResponse<>(page.getContent().stream().map(mapper).toList(),
                page.getNumber() + 1, page.getSize(), page.getTotalElements(), page.getTotalPages());
    }
}
