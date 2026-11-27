package com.emit.partenariat.controller;

import com.emit.partenariat.dto.ContratDtos.AlerteResponse;
import com.emit.partenariat.service.ContratService;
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
@RequestMapping("/api/admin/alertes")
@RequiredArgsConstructor
@Tag(name = "Alertes de contrats (RG3)")
public class AlerteController {

    private final ContratService contratService;

    @GetMapping
    public List<AlerteResponse> lister(@RequestParam(required = false) Boolean traitee) {
        return contratService.alertes(traitee);
    }

    @PatchMapping("/{id}/traiter")
    public AlerteResponse traiter(@PathVariable Long id) {
        return contratService.traiterAlerte(id);
    }

    /** Déclenche immédiatement la vérification (normalement exécutée chaque jour). */
    @PostMapping("/verifier")
    public Map<String, Integer> verifier() {
        return Map.of("alertesCreees", contratService.verifierExpirations());
    }
}
