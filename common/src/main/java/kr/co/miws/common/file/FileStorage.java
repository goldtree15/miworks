package kr.co.miws.common.file;

import java.io.IOException;
import java.io.InputStream;

/**
 * 파일 내용 저장소. 경로는 저장소 안의 상대 경로(객체 키)이고 원래 파일명을 쓰지 않는다.
 * 구현: 로컬 디스크({@link LocalFileStorage}). 운영 Object Storage 구현은 저장소 계약(C-4) 뒤에 추가한다.
 */
public interface FileStorage {

    void write(String path, InputStream content) throws IOException;

    InputStream read(String path) throws IOException;

    /** 없는 파일이면 아무 일도 하지 않는다. */
    void delete(String path) throws IOException;
}
