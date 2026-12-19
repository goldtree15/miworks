package kr.co.miws.common.file;

import java.io.IOException;
import java.io.InputStream;
import java.util.Arrays;
import java.util.Locale;
import java.util.Optional;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

/**
 * 첨부로 받는 파일 형식(허용 목록). 확장자와 파일 앞부분(시그니처)이 함께 맞아야 받는다.
 * 설계: docs/intent/homepage-attachment.md §2.3. 압축(zip)·실행·svg·html은 목록에 없으므로 받지 않는다.
 */
public enum AttachmentType {

    PDF("pdf", "application/pdf", Container.PDF),
    JPG("jpg", "image/jpeg", Container.JPEG),
    JPEG("jpeg", "image/jpeg", Container.JPEG),
    PNG("png", "image/png", Container.PNG),
    DOC("doc", "application/msword", Container.OLE2),
    XLS("xls", "application/vnd.ms-excel", Container.OLE2),
    PPT("ppt", "application/vnd.ms-powerpoint", Container.OLE2),
    HWP("hwp", "application/x-hwp", Container.OLE2),
    DOCX("docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", Container.OOXML),
    XLSX("xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", Container.OOXML),
    PPTX("pptx", "application/vnd.openxmlformats-officedocument.presentationml.presentation", Container.OOXML),
    HWPX("hwpx", "application/hwp+zip", Container.HWPX);

    private final String ext;
    private final String contentType;
    private final Container container;

    AttachmentType(String ext, String contentType, Container container) {
        this.ext = ext;
        this.contentType = contentType;
        this.container = container;
    }

    public String ext() {
        return ext;
    }

    /** 내려받기 응답의 Content-Type. 저장하지 않고 확장자로 정한다. */
    public String contentType() {
        return contentType;
    }

    /** 파일명의 마지막 확장자로 형식을 찾는다(대소문자 무시). */
    public static Optional<AttachmentType> fromFileName(String fileName) {
        if (fileName == null) {
            return Optional.empty();
        }
        int dot = fileName.lastIndexOf('.');
        if (dot < 0 || dot == fileName.length() - 1) {
            return Optional.empty();
        }
        String ext = fileName.substring(dot + 1).toLowerCase(Locale.ROOT);
        return Arrays.stream(values()).filter(t -> t.ext.equals(ext)).findFirst();
    }

    /** 파일 내용이 이 형식의 시그니처와 맞는지 확인한다. 스트림은 이 메서드가 닫지 않는다. */
    public boolean matches(InputStream in) throws IOException {
        return container.matches(in);
    }

    private enum Container {
        PDF(new byte[] {'%', 'P', 'D', 'F', '-'}),
        JPEG(new byte[] {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF}),
        PNG(new byte[] {(byte) 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A}),
        OLE2(new byte[] {(byte) 0xD0, (byte) 0xCF, 0x11, (byte) 0xE0, (byte) 0xA1, (byte) 0xB1, 0x1A, (byte) 0xE1}),
        /** OOXML은 zip 안에 [Content_Types].xml이 있어야 한다. */
        OOXML(null),
        /** HWPX는 zip 안에 mimetype 항목이 있어야 한다. */
        HWPX(null);

        private static final byte[] ZIP = {'P', 'K', 0x03, 0x04};
        private static final int MAX_ZIP_ENTRIES = 200;

        private final byte[] magic;

        Container(byte[] magic) {
            this.magic = magic;
        }

        boolean matches(InputStream in) throws IOException {
            if (magic != null) {
                return Arrays.equals(in.readNBytes(magic.length), magic);
            }
            byte[] head = in.readNBytes(ZIP.length);
            if (!Arrays.equals(head, ZIP)) {
                return false;
            }
            String required = this == OOXML ? "[Content_Types].xml" : "mimetype";
            ZipInputStream zip = new ZipInputStream(new java.io.SequenceInputStream(
                    new java.io.ByteArrayInputStream(head), in));
            try {
                ZipEntry entry;
                int count = 0;
                while ((entry = zip.getNextEntry()) != null && count++ < MAX_ZIP_ENTRIES) {
                    if (required.equals(entry.getName())) {
                        return true;
                    }
                }
            } catch (java.util.zip.ZipException e) {
                return false;
            }
            return false;
        }
    }
}
