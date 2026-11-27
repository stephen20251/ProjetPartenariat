package com.emit.partenariat.controller;

import com.emit.partenariat.dto.OffreDtos.*;
import com.emit.partenariat.enums.TypeOffre;
import com.emit.partenariat.service.OffreService;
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
@RequestMapping("/api/offres")
@RequiredArgsConstructor
@Tag(name = "Offres (projets / stages)")
public class OffreController {

    private final OffreService offreService;

    @GetMapping
    public List<OffreResponse> lister(@RequestParam(required = false) TypeOffre type,
                                      @RequestParam(required = false) Long idPartenaire) {
        return offreService.lister(type, idPartenaire);
    }

    @GetMapping("/{id}")
    public OffreResponse get(@PathVariable Long id) {
        return offreService.get(id);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','PARTENAIRE')")
    @ResponseStatus(HttpStatus.CREATED)
    public OffreResponse creer(@Valid @RequestBody OffreRequest req) {
        return offreService.creer(req);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','PARTENAIRE')")
    public OffreResponse modifier(@PathVariable Long id, @Valid @RequestBody OffreRequest req) {
        return offreService.modifier(id, req);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','PARTENAIRE')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimer(@PathVariable Long id) {
        offreService.supprimer(id);
    }
}
