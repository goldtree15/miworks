package kr.co.miws.office.permission;

/** 메뉴 권한 행위. tb_cm_role_menu_s의 read_yn·create_yn·update_yn·delete_yn과 1:1. */
public enum MenuAction {
    /** 조회(목록·단건) */
    READ,
    /** 등록 */
    CREATE,
    /** 수정(사용 중지·복구 포함) */
    UPDATE,
    /** 삭제. 물리 삭제 API가 없으므로 현재 쓰지 않는다(미확정: 필요한 업무가 생기면 정의). */
    DELETE
}
