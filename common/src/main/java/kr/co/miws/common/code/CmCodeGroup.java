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

/** 공통코드 그룹 {@code tb_cm_code_m}. 업무 키 group_cd는 등록 후 바꾸지 않는다. */
@Entity
@Table(name = "tb_cm_code_m")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class CmCodeGroup extends BaseEntity {

    /** 감사 로그 대상 유형(테이블 이름에서 tb_를 뺀 대문자). */
    public static final String TARGET_TP = "CM_CODE_M";

    @Column(name = "group_cd", nullable = false, updatable = false, length = 20)
    private String groupCd;

    @Column(name = "group_nm", nullable = false, length = 50)
    private String groupNm;

    CmCodeGroup(String groupCd, String groupNm, String useYn) {
        this.groupCd = groupCd;
        this.groupNm = groupNm;
        changeUseYn(useYn);
    }

    /** 수정하고 바뀐 컬럼 이름을 돌려준다(감사 로그용). */
    List<String> update(String groupNm, String useYn) {
        List<String> changed = new ArrayList<>();
        if (!Objects.equals(this.groupNm, groupNm)) {
            this.groupNm = groupNm;
            changed.add("group_nm");
        }
        if (!Objects.equals(getUseYn(), useYn)) {
            changeUseYn(useYn);
            changed.add("use_yn");
        }
        return changed;
    }
}
