package com.emit.partenariat.controller;

import com.emit.partenariat.dto.PartenaireDtos.*;
import com.emit.partenariat.dto.ProjetDtos.ProjetResponse;
import com.emit.partenariat.enums.StatutPartenaire;
import com.emit.partenariat.service.PartenaireService;
import com.emit.partenariat.service.ProjetService;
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
@RequestMapping("/api/partenaires")
@RequiredArgsConstructor
@Tag(name = "Partenaires")
public class PartenaireController {

    private final PartenaireService partenaireService;
    private final ProjetService projetService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<PartenaireResponse> lister(@RequestParam(required = false) StatutPartenaire statut) {
        return partenaireService.lister(statut);
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('PARTENAIRE')")
    public PartenaireResponse moi() {
        return partenaireService.moi();
    }

    @GetMapping("/me/historique")
    @PreAuthorize("hasRole('PARTENAIRE')")
    public List<ProjetResponse> historique() {
        return projetService.historiquePartenaire();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','PARTENAIRE')")
    public PartenaireResponse get(@PathVariable Long id) {
        return partenaireService.get(id);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.CREATED)
    public PartenaireResponse creer(@Valid @RequestBody PartenaireRequest req) {
        return partenaireService.creer(req);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','PARTENAIRE')")
    public PartenaireResponse modifier(@PathVariable Long id, @Valid @RequestBody PartenaireRequest req) {
        return partenaireService.modifier(id, req);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','PARTENAIRE')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimer(@PathVariable Long id) {
        partenaireService.supprimer(id);
    }
}
