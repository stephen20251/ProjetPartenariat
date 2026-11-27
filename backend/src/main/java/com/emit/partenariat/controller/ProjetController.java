package com.emit.partenariat.controller;

import com.emit.partenariat.dto.EtudiantDtos.MatchResponse;
import com.emit.partenariat.dto.ProjetDtos.*;
import com.emit.partenariat.enums.StatutProjet;
import com.emit.partenariat.service.EquipeService;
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
@RequestMapping("/api/projets")
@RequiredArgsConstructor
@Tag(name = "Projets")
public class ProjetController {

    private final ProjetService projetService;
    private final EquipeService equipeService;

    @GetMapping
    public List<ProjetResponse> lister(@RequestParam(required = false) StatutProjet statut,
                                       @RequestParam(required = false) Long idPartenaire) {
        return projetService.lister(statut, idPartenaire);
    }

    @GetMapping("/{id}")
    public ProjetResponse get(@PathVariable Long id) {
        return projetService.get(id);
    }

    @GetMapping("/{id}/avancement")
    public AvancementResponse avancement(@PathVariable Long id) {
        return projetService.avancement(id);
    }

    /** Partenaire : proposition (EN_ATTENTE). Admin : création directe (EN_COURS). */
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','PARTENAIRE')")
    @ResponseStatus(HttpStatus.CREATED)
    public ProjetResponse creer(@Valid @RequestBody ProjetRequest req) {
        return projetService.creer(req);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','PARTENAIRE')")
    public ProjetResponse modifier(@PathVariable Long id, @Valid @RequestBody ProjetRequest req) {
        return projetService.modifier(id, req);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','PARTENAIRE')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimer(@PathVariable Long id) {
        projetService.supprimer(id);
    }

    @PatchMapping("/{id}/valider")
    @PreAuthorize("hasRole('ADMIN')")
    public ProjetResponse valider(@PathVariable Long id) {
        return projetService.valider(id);
    }

    @PatchMapping("/{id}/rejeter")
    @PreAuthorize("hasRole('ADMIN')")
    public ProjetResponse rejeter(@PathVariable Long id, @RequestBody(required = false) RejetRequest req) {
        return projetService.rejeter(id, req);
    }

    @PatchMapping("/{id}/cloturer")
    @PreAuthorize("hasRole('ADMIN')")
    public ProjetResponse cloturer(@PathVariable Long id) {
        return projetService.cloturer(id);
    }

    @PatchMapping("/{id}/responsable")
    @PreAuthorize("hasRole('ADMIN')")
    public ProjetResponse affecterResponsable(@PathVariable Long id,
                                              @RequestParam(required = false) Long idResponsable) {
        return projetService.affecterResponsable(id, idResponsable);
    }

    /** RG8 : étudiants classés par adéquation de compétences avec le projet. */
    @GetMapping("/{id}/etudiants-suggeres")
    @PreAuthorize("hasAnyRole('ADMIN','PARTENAIRE')")
    public List<MatchResponse> etudiantsSuggeres(@PathVariable Long id) {
        return equipeService.etudiantsSuggeres(id);
    }
}
