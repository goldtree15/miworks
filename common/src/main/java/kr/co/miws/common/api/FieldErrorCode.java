package kr.co.miws.common.api;

/** 입력 항목 오류 코드. 화면은 이 코드로 문구(KO/EN)를 고를 수 있다. */
public enum FieldErrorCode {
    /** 필수 값 없음 */
    REQUIRED,
    /** 최대 길이 초과 */
    TOO_LONG,
    /** 형식 불일치(패턴·날짜 형식 등) */
    INVALID_FORMAT,
    /** 공통코드 등 허용 목록에 없는 값 */
    INVALID_CODE,
    /** 숫자 범위 밖 */
    OUT_OF_RANGE,
    /** 같은 키가 이미 있음 */
    DUPLICATE,
    /** 동의 필요(홈페이지 문의) */
    CONSENT_REQUIRED
}
