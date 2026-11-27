package com.emit.partenariat.controller;

import com.emit.partenariat.dto.TacheDtos.*;
import com.emit.partenariat.service.TacheService;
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
@RequestMapping("/api/taches")
@RequiredArgsConstructor
@Tag(name = "Tâches")
public class TacheController {

    private final TacheService tacheService;

    @GetMapping
    public List<TacheResponse> parProjet(@RequestParam Long idProjet) {
        return tacheService.parProjet(idProjet);
    }

    @GetMapping("/mes-taches")
    @PreAuthorize("hasRole('ETUDIANT')")
    public List<TacheResponse> mesTaches() {
        return tacheService.mesTaches();
    }

    @GetMapping("/{id}")
    public TacheResponse get(@PathVariable Long id) {
        return tacheService.get(id);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.CREATED)
    public TacheResponse creer(@Valid @RequestBody TacheRequest req) {
        return tacheService.creer(req);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public TacheResponse modifier(@PathVariable Long id, @Valid @RequestBody TacheRequest req) {
        return tacheService.modifier(id, req);
    }

    @PatchMapping("/{id}/statut")
    @PreAuthorize("hasAnyRole('ADMIN','ETUDIANT')")
    public TacheResponse changerStatut(@PathVariable Long id, @Valid @RequestBody StatutTacheRequest req) {
        return tacheService.changerStatut(id, req);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimer(@PathVariable Long id) {
        tacheService.supprimer(id);
    }
}
