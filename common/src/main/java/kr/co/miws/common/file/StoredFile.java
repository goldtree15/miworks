package kr.co.miws.common.file;

/** 저장소에 쓴 뒤 아직 DB에 저장하지 않은 파일. DB 저장이 실패하면 {@link FileService#discard}로 지운다. */
public record StoredFile(String fileKey, String fileNm, AttachmentType type, long fileSize, String fileHash,
        String filePath) {
}
