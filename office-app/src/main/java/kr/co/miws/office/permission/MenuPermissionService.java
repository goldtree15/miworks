package kr.co.miws.office.permission;

import java.util.List;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

/**
 * 사용자의 메뉴 권한 계산. 화면 메뉴 표시(/api/auth/menus)와 서버 검사(@MenuAuth)가 같은 SQL을 쓴다.
 *
 * <p>규칙: 사용 중인 사용자(use_yn='Y', lock_yn='N')의 사용 중인 역할들 → 역할-메뉴 권한을 합친다(하나라도 Y면 Y).
 * 메뉴의 시스템(sys_cd)에 대한 모듈 권한이 오늘 유효해야 한다. 세션에 캐시하지 않고 매 요청 DB를 본다
 * (권한 변경이 바로 반영되게, 사용자 20명 규모).
 */
@Service
public class MenuPermissionService {

    /** 사용자 메뉴 권한. 값은 Y/N. */
    public record MenuPermission(String menuCd, String menuNm, String upperMenuCd, String sysCd, String menuUri,
                                 int sortOrd, String readYn, String createYn, String updateYn, String deleteYn) {

        public boolean allows(MenuAction action) {
            return "Y".equals(switch (action) {
                case READ -> readYn;
                case CREATE -> createYn;
                case UPDATE -> updateYn;
                case DELETE -> deleteYn;
            });
        }
    }

    private static final String SQL = """
            SELECT m.menu_cd, m.menu_nm, m.upper_menu_cd, m.sys_cd, m.menu_uri, m.sort_ord,
                   MAX(rm.read_yn) AS read_yn, MAX(rm.create_yn) AS create_yn,
                   MAX(rm.update_yn) AS update_yn, MAX(rm.delete_yn) AS delete_yn
              FROM tb_cm_user_m u
              JOIN tb_cm_user_role_s ur ON ur.login_id = u.login_id AND ur.use_yn = 'Y'
              JOIN tb_cm_role_m r ON r.role_cd = ur.role_cd AND r.use_yn = 'Y'
              JOIN tb_cm_role_menu_s rm ON rm.role_cd = ur.role_cd AND rm.use_yn = 'Y'
              JOIN tb_cm_menu_m m ON m.menu_cd = rm.menu_cd AND m.use_yn = 'Y'
             WHERE u.login_id = ? AND u.use_yn = 'Y' AND u.lock_yn = 'N'
               AND EXISTS (SELECT 1 FROM tb_cm_user_module_s um
                            WHERE um.login_id = u.login_id AND um.module_cd = m.sys_cd
                              AND um.use_yn = 'Y' AND um.revoke_dt IS NULL
                              AND um.start_date <= CURRENT_DATE
                              AND (um.end_date IS NULL OR um.end_date >= CURRENT_DATE))
               %s
             GROUP BY m.menu_cd, m.menu_nm, m.upper_menu_cd, m.sys_cd, m.menu_uri, m.sort_ord
             ORDER BY m.sys_cd, m.sort_ord, m.menu_cd
            """;
    // MAX('Y','N') = 'Y': 역할 중 하나라도 Y면 Y.

    private final JdbcTemplate jdbc;

    public MenuPermissionService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    /** 조회 권한이 있는 메뉴 전체(화면 메뉴 트리용). */
    public List<MenuPermission> readableMenus(String loginId) {
        return query(SQL.formatted(""), loginId).stream().filter(p -> p.allows(MenuAction.READ)).toList();
    }

    public boolean allows(String loginId, String menuCd, MenuAction action) {
        return query(SQL.formatted("AND m.menu_cd = ?"), loginId, menuCd).stream()
                .anyMatch(p -> p.allows(action));
    }

    private List<MenuPermission> query(String sql, Object... args) {
        return jdbc.query(sql, (rs, i) -> new MenuPermission(
                rs.getString("menu_cd"), rs.getString("menu_nm"), rs.getString("upper_menu_cd"),
                rs.getString("sys_cd"), rs.getString("menu_uri"), rs.getInt("sort_ord"),
                rs.getString("read_yn"), rs.getString("create_yn"),
                rs.getString("update_yn"), rs.getString("delete_yn")), args);
    }
}
