package kr.co.miws.common.code;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import kr.co.miws.common.domain.BaseEntity;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

/** 공통코드 상세 {@code tb_cm_code_d}. 업무 키 (group_cd, code_cd)는 등록 후 바꾸지 않는다. */
@Entity
@Table(name = "tb_cm_code_d")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class CmCode extends BaseEntity {

    public static final String TARGET_TP = "CM_CODE_D";

    @Column(name = "group_cd", nullable = false, updatable = false, length = 20)
    private String groupCd;

    @Column(name = "code_cd", nullable = false, updatable = false, length = 20)
    private String codeCd;

    @Column(name = "code_nm", nullable = false, length = 50)
    private String codeNm;

    @Column(name = "code_desc", length = 1000)
    private String codeDesc;

    @Column(name = "sort_ord", nullable = false)
    private int sortOrd;

    CmCode(String groupCd, String codeCd, String codeNm, String codeDesc, int sortOrd, String useYn) {
        this.groupCd = groupCd;
        this.codeCd = codeCd;
        this.codeNm = codeNm;
        this.codeDesc = codeDesc;
        this.sortOrd = sortOrd;
        changeUseYn(useYn);
    }

    List<String> update(String codeNm, String codeDesc, int sortOrd, String useYn) {
        List<String> changed = new ArrayList<>();
        if (!Objects.equals(this.codeNm, codeNm)) {
            this.codeNm = codeNm;
            changed.add("code_nm");
        }
        if (!Objects.equals(this.codeDesc, codeDesc)) {
            this.codeDesc = codeDesc;
            changed.add("code_desc");
        }
        if (this.sortOrd != sortOrd) {
            this.sortOrd = sortOrd;
            changed.add("sort_ord");
        }
        if (!Objects.equals(getUseYn(), useYn)) {
            changeUseYn(useYn);
            changed.add("use_yn");
        }
        return changed;
    }

    /** 감사 로그 대상 키. */
    String targetKey() {
        return groupCd + ":" + codeCd;
    }
}
