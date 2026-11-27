package com.emit.partenariat.controller;

import com.emit.partenariat.dto.EvaluationDtos.*;
import com.emit.partenariat.service.EvaluationService;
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
@RequestMapping("/api/evaluations")
@RequiredArgsConstructor
@Tag(name = "Évaluations")
public class EvaluationController {

    private final EvaluationService evaluationService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<EvaluationResponse> lister() {
        return evaluationService.lister();
    }

    @GetMapping("/projet/{idProjet}")
    public EvaluationResponse parProjet(@PathVariable Long idProjet) {
        return evaluationService.parProjet(idProjet);
    }

    @GetMapping("/partenaire/{idPartenaire}")
    @PreAuthorize("hasAnyRole('ADMIN','PARTENAIRE')")
    public List<EvaluationResponse> parPartenaire(@PathVariable Long idPartenaire) {
        return evaluationService.parPartenaire(idPartenaire);
    }

    @PostMapping
    @PreAuthorize("hasRole('PARTENAIRE')")
    @ResponseStatus(HttpStatus.CREATED)
    public EvaluationResponse creer(@Valid @RequestBody EvaluationRequest req) {
        return evaluationService.creer(req);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimer(@PathVariable Long id) {
        evaluationService.supprimer(id);
    }
}
