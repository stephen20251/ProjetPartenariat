package com.emit.partenariat.controller;

import com.emit.partenariat.dto.CommonDtos.*;
import com.emit.partenariat.service.ReferentielService;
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
@RequiredArgsConstructor
@Tag(name = "Référentiels (compétences, responsables, matricules)")
public class ReferentielController {

    private final ReferentielService referentielService;

    // Compétences : lecture pour tous les utilisateurs connectés, écriture admin
    @GetMapping("/api/competences")
    public List<CompetenceResponse> competences() {
        return referentielService.competences();
    }

    @PostMapping("/api/admin/competences")
    @ResponseStatus(HttpStatus.CREATED)
    public CompetenceResponse creerCompetence(@Valid @RequestBody CompetenceRequest req) {
        return referentielService.creerCompetence(req);
    }

    @DeleteMapping("/api/admin/competences/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimerCompetence(@PathVariable Long id) {
        referentielService.supprimerCompetence(id);
    }

    // Responsables
    @GetMapping("/api/admin/responsables")
    public List<ResponsableResponse> responsables() {
        return referentielService.responsables();
    }

    @GetMapping("/api/admin/responsables/{id}")
    public ResponsableResponse responsable(@PathVariable Long id) {
        return referentielService.getResponsable(id);
    }

    @PostMapping("/api/admin/responsables")
    @ResponseStatus(HttpStatus.CREATED)
    public ResponsableResponse creerResponsable(@Valid @RequestBody ResponsableRequest req) {
        return referentielService.creerResponsable(req);
    }

    @PutMapping("/api/admin/responsables/{id}")
    public ResponsableResponse modifierResponsable(@PathVariable Long id, @Valid @RequestBody ResponsableRequest req) {
        return referentielService.modifierResponsable(id, req);
    }

    @DeleteMapping("/api/admin/responsables/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimerResponsable(@PathVariable Long id) {
        referentielService.supprimerResponsable(id);
    }

    // Matricules validés par l'établissement (RG1)
    @GetMapping("/api/admin/matricules")
    public List<MatriculeResponse> matricules() {
        return referentielService.matricules();
    }

    @PostMapping("/api/admin/matricules")
    @ResponseStatus(HttpStatus.CREATED)
    public List<MatriculeResponse> ajouterMatricules(@Valid @RequestBody MatriculesRequest req) {
        return referentielService.ajouterMatricules(req);
    }

    @DeleteMapping("/api/admin/matricules/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimerMatricule(@PathVariable Long id) {
        referentielService.supprimerMatricule(id);
    }
}
