package kr.co.miws.office.auth;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

/**
 * local 프로필 전용. data/V2 시드의 자리표시 해시({REPLACE_...})를 환경 변수
 * {@code MIWORKS_AUTH_DEV_INIT_PASSWORD} 값의 해시로 바꾼다. 값은 저장소에 두지 않는다.
 * pw_init_yn='Y'는 그대로 두므로 첫 로그인 때 비밀번호를 바꿔야 한다.
 * 운영 계정 발급(임시 비밀번호 메일)은 사원등록 슬라이스 범위다.
 */
@Component
@Profile("local")
public class DevPasswordInitializer implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DevPasswordInitializer.class);

    private final JdbcTemplate jdbc;
    private final PasswordEncoder encoder;
    private final AuthProperties props;

    public DevPasswordInitializer(JdbcTemplate jdbc, PasswordEncoder encoder, AuthProperties props) {
        this.jdbc = jdbc;
        this.encoder = encoder;
        this.props = props;
    }

    @Override
    public void run(ApplicationArguments args) {
        String pw = props.devInitPassword();
        if (!StringUtils.hasText(pw)) {
            return;
        }
        if (!PasswordPolicy.satisfies(pw)) {
            log.warn("MIWORKS_AUTH_DEV_INIT_PASSWORD가 비밀번호 정책에 맞지 않아 시드 비밀번호를 설정하지 않았습니다.");
            return;
        }
        int n = jdbc.update(
                "UPDATE tb_cm_user_m SET password_hash = ? WHERE password_hash LIKE '{REPLACE%'",
                encoder.encode(pw));
        if (n > 0) {
            log.info("시드 사용자 {}명의 초기 비밀번호를 설정했습니다(첫 로그인 시 변경 필요).", n);
        }
    }
}
