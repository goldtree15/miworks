package kr.co.miws.homepage.inquiry;

import java.util.List;

public class InquiryValidationException extends RuntimeException {

    private final transient List<ApiError.FieldError> fieldErrors;

    public InquiryValidationException(List<ApiError.FieldError> fieldErrors) {
        super("inquiry validation failed");
        this.fieldErrors = List.copyOf(fieldErrors);
    }

    public List<ApiError.FieldError> getFieldErrors() {
        return fieldErrors;
    }
}
