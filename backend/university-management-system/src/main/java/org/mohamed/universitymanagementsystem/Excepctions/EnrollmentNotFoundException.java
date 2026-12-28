package org.mohamed.universitymanagementsystem.Excepctions;

public class EnrollmentNotFoundException extends RuntimeException{

    public EnrollmentNotFoundException() {
    }

    public EnrollmentNotFoundException(String message) {
        super(message);
    }

    public EnrollmentNotFoundException(String message, Throwable cause) {
        super(message, cause);
    }

    public EnrollmentNotFoundException(Throwable cause) {
        super(cause);
    }

    public EnrollmentNotFoundException(String message, Throwable cause, boolean enableSuppression, boolean writableStackTrace) {
        super(message, cause, enableSuppression, writableStackTrace);
    }
}
