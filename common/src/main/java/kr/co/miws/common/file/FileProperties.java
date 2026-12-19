package kr.co.miws.common.file;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * 파일 저장소 설정(application.yml {@code miworks.file.*}).
 *
 * @param localRoot 로컬 디스크 저장소 루트. 비우면 작업 폴더 아래 data/files
 */
@ConfigurationProperties(prefix = "miworks.file")
public record FileProperties(String localRoot) {

    public FileProperties {
        if (localRoot == null || localRoot.isBlank()) {
            localRoot = "data/files";
        }
    }
}
