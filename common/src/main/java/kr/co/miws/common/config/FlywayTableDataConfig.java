package kr.co.miws.common.config;

import org.flywaydb.core.Flyway;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnClass;
import org.springframework.boot.autoconfigure.flyway.FlywayMigrationStrategy;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Flyway를 두 번 실행한다: {@code db/migration/table}(DDL) → {@code db/migration/data}(시드 DML).
 *
 * <p>두 폴더는 버전 번호를 각자 1부터 매기므로 이력 테이블도 따로 둔다.
 * table은 Spring Boot 기본 설정({@code spring.flyway.*}, 이력 {@code flyway_schema_history})으로 돌고,
 * data는 같은 설정을 복사해 location과 이력 테이블({@code flyway_data_history})만 바꿔 돈다.
 * 규칙: {@code docs/db-migration.md}
 *
 * <p>{@code spring.flyway.enabled=false}이면(homepage-app 운영·로컬) Spring Boot가 이 전략을 호출하지 않으므로
 * data 마이그레이션도 실행되지 않는다.
 */
@Configuration(proxyBeanMethods = false)
@ConditionalOnClass(Flyway.class)
public class FlywayTableDataConfig {

    @Bean
    public FlywayMigrationStrategy tableThenDataMigrationStrategy(
            @Value("${miworks.flyway.data.locations:classpath:db/migration/data}") String dataLocations,
            @Value("${miworks.flyway.data.table:flyway_data_history}") String dataHistoryTable) {
        return tableFlyway -> {
            tableFlyway.migrate();
            Flyway.configure()
                    .configuration(tableFlyway.getConfiguration())
                    .locations(dataLocations)
                    .table(dataHistoryTable)
                    // table 마이그레이션 뒤라 스키마가 비어 있지 않다. 이력 테이블이 없으면 버전 0으로 기준선을 잡고 data V1부터 적용한다.
                    .baselineOnMigrate(true)
                    .baselineVersion("0")
                    .load()
                    .migrate();
        };
    }
}
