package org.mohamed.universitymanagementsystem.Excepctions;

public class ForbiddenException extends RuntimeException {
    public ForbiddenException(String message) {
        super(message);
    }
}
