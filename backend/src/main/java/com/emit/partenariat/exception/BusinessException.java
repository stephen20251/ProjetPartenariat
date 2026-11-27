package com.emit.partenariat.exception;

/** Violation d'une règle de gestion (RGx) : renvoyée en HTTP 409. */
public class BusinessException extends RuntimeException {
    public BusinessException(String message) {
        super(message);
    }
}
