package com.emit.partenariat.exception;

import java.time.LocalDateTime;
import java.util.Map;

public record ApiError(LocalDateTime timestamp, int status, String erreur, String message,
                       String chemin, Map<String, String> details) {
}
