package kr.co.miws.common.api;

import java.util.List;

/**
 * 페이징 없는 목록 응답: {@code { items }}. 마스터에 딸린 상세 목록, 선택 상자용 코드 목록처럼 전체를 한 번에 주는 경우.
 * 배열을 최상위로 주지 않는다(나중에 필드를 더해도 호환되게).
 */
public record ListResponse<T>(List<T> items) {

    public static <T> ListResponse<T> of(List<T> items) {
        return new ListResponse<>(List.copyOf(items));
    }
}
