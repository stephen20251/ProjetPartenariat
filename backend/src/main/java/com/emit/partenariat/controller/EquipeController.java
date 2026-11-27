package com.emit.partenariat.controller;

import com.emit.partenariat.dto.EquipeDtos.*;
import com.emit.partenariat.service.EquipeService;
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
@RequestMapping("/api/equipes")
@RequiredArgsConstructor
@Tag(name = "Équipes")
public class EquipeController {

    private final EquipeService equipeService;

    @GetMapping
    public List<EquipeResponse> lister() {
        return equipeService.lister();
    }

    @GetMapping("/{id}")
    public EquipeResponse get(@PathVariable Long id) {
        return equipeService.get(id);
    }

    @GetMapping("/projet/{idProjet}")
    public EquipeResponse parProjet(@PathVariable Long idProjet) {
        return equipeService.parProjet(idProjet);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','PARTENAIRE')")
    @ResponseStatus(HttpStatus.CREATED)
    public EquipeResponse creer(@Valid @RequestBody EquipeRequest req) {
        return equipeService.creer(req);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','PARTENAIRE')")
    public EquipeResponse renommer(@PathVariable Long id, @Valid @RequestBody EquipeUpdateRequest req) {
        return equipeService.renommer(id, req);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','PARTENAIRE')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimer(@PathVariable Long id) {
        equipeService.supprimer(id);
    }

    @PostMapping("/{id}/membres")
    @PreAuthorize("hasAnyRole('ADMIN','PARTENAIRE')")
    public EquipeResponse ajouterMembre(@PathVariable Long id, @Valid @RequestBody MembreRequest req) {
        return equipeService.ajouterMembre(id, req);
    }

    @DeleteMapping("/{id}/membres/{idEtudiant}")
    @PreAuthorize("hasAnyRole('ADMIN','PARTENAIRE')")
    public EquipeResponse retirerMembre(@PathVariable Long id, @PathVariable Long idEtudiant) {
        return equipeService.retirerMembre(id, idEtudiant);
    }
}
