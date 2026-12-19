package kr.co.miws.common.file;

import java.io.BufferedInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.security.DigestInputStream;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HexFormat;
import java.util.List;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

/**
 * 첨부파일 공통 처리: 형식 검사 → 저장소에 쓰기 → 메타 저장. 원래 파일명은 개인정보가 있을 수 있어 로그에 남기지 않는다.
 *
 * <p>순서: {@link #check}로 모두 통과한 뒤 {@link #store}(저장소) → 업무 트랜잭션 안에서 {@link #save}(DB).
 * 업무 트랜잭션이 실패하면 호출 측이 {@link #discard}로 저장소 파일을 지운다.
 */
@Service
public class FileService {

    static final int FILE_NM_MAX = 200;
    private static final Logger log = LoggerFactory.getLogger(FileService.class);
    private static final DateTimeFormatter YEAR_MONTH = DateTimeFormatter.ofPattern("yyyy/MM");

    private final FileStorage storage;
    private final CmFileRepository repository;

    public FileService(FileStorage storage, CmFileRepository repository) {
        this.storage = storage;
        this.repository = repository;
    }

    /** 확장자 허용 목록 + 내용 시그니처를 확인한다. */
    public AttachmentCheck check(MultipartFile file) {
        AttachmentType type = AttachmentType.fromFileName(cleanFileName(file.getOriginalFilename())).orElse(null);
        if (type == null) {
            return new AttachmentCheck(null, "FILE_TYPE_NOT_ALLOWED");
        }
        try (InputStream in = new BufferedInputStream(file.getInputStream())) {
            return type.matches(in) ? new AttachmentCheck(type, null) : new AttachmentCheck(null, "FILE_TYPE_NOT_ALLOWED");
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    /**
     * 저장소에 쓴다. 경로는 {@code {dir}/yyyy/MM/{file_key}}. 실패하면 이 호출에서 쓴 파일을 지우고 예외를 던진다.
     */
    public List<StoredFile> store(String dir, List<MultipartFile> files, List<AttachmentType> types, LocalDateTime nowKst) {
        List<StoredFile> stored = new java.util.ArrayList<>();
        try {
            for (int i = 0; i < files.size(); i++) {
                stored.add(storeOne(dir, files.get(i), types.get(i), nowKst));
            }
            return stored;
        } catch (IOException | RuntimeException e) {
            discard(stored);
            throw e instanceof IOException io ? new UncheckedIOException(io) : (RuntimeException) e;
        }
    }

    /** 메타를 저장한다. 업무 트랜잭션 안에서 부른다. */
    public CmFile save(StoredFile file, String loginId, LocalDateTime nowKst) {
        return repository.save(CmFile.of(file, loginId, nowKst));
    }

    /** 저장소 파일을 지운다(실패해도 다른 파일은 계속 지우고 로그만 남긴다). */
    public void discard(List<StoredFile> files) {
        for (StoredFile f : files) {
            try {
                storage.delete(f.filePath());
            } catch (IOException | RuntimeException e) {
                log.warn("첨부파일 정리 실패 fileKey={}", f.fileKey());
            }
        }
    }

    private StoredFile storeOne(String dir, MultipartFile file, AttachmentType type, LocalDateTime nowKst)
            throws IOException {
        String fileKey = UUID.randomUUID().toString();
        String path = dir + "/" + nowKst.format(YEAR_MONTH) + "/" + fileKey;
        MessageDigest sha = sha256();
        try (InputStream in = new DigestInputStream(file.getInputStream(), sha)) {
            storage.write(path, in);
        }
        String hash = HexFormat.of().formatHex(sha.digest());
        return new StoredFile(fileKey, truncate(cleanFileName(file.getOriginalFilename()), type), type,
                file.getSize(), hash, path);
    }

    /** 경로 부분과 제어문자를 없앤 파일명. 비면 null. */
    static String cleanFileName(String original) {
        if (original == null) {
            return null;
        }
        String name = original.substring(Math.max(original.lastIndexOf('/'), original.lastIndexOf('\\')) + 1);
        name = name.replaceAll("\\p{Cntrl}", "").strip();
        return name.isEmpty() ? null : name;
    }

    /** 200자를 넘으면 확장자를 살리고 앞부분을 자른다. */
    static String truncate(String name, AttachmentType type) {
        if (name == null || name.length() <= FILE_NM_MAX) {
            return name;
        }
        String suffix = "." + type.ext();
        return name.substring(0, FILE_NM_MAX - suffix.length()) + suffix;
    }

    private static MessageDigest sha256() {
        try {
            return MessageDigest.getInstance("SHA-256");
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
