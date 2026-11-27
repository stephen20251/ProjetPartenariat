package com.emit.partenariat.controller;

import com.emit.partenariat.dto.CommonDtos.NotificationResponse;
import com.emit.partenariat.service.NotificationService;
import lombok.RequiredArgsConstructor;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
@Tag(name = "Notifications")
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping
    public List<NotificationResponse> mesNotifications() {
        return notificationService.mesNotifications();
    }

    @GetMapping("/non-lues")
    public Map<String, Long> nonLues() {
        return Map.of("nonLues", notificationService.nombreNonLues());
    }

    @PatchMapping("/{id}/lue")
    public NotificationResponse marquerLue(@PathVariable Long id) {
        return notificationService.marquerLue(id);
    }

    @PatchMapping("/lues")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void toutMarquerLu() {
        notificationService.toutMarquerLu();
    }
}
