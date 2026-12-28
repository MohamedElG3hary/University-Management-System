package org.mohamed.universitymanagementsystem.Excepctions;

public class DuplicateResourceException extends RuntimeException {
    public DuplicateResourceException(String message) {
        super(message);
    }
}
