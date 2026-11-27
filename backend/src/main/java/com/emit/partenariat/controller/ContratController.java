package com.emit.partenariat.controller;

import com.emit.partenariat.dto.ContratDtos.*;
import com.emit.partenariat.enums.StatutContrat;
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
@RequestMapping("/api/contrats")
@RequiredArgsConstructor
@Tag(name = "Contrats")
public class ContratController {

    private final ContratService contratService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','PARTENAIRE')")
    public List<ContratResponse> lister(@RequestParam(required = false) Long idPartenaire,
                                        @RequestParam(required = false) StatutContrat statut) {
        return contratService.lister(idPartenaire, statut);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','PARTENAIRE')")
    public ContratResponse get(@PathVariable Long id) {
        return contratService.get(id);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.CREATED)
    public ContratResponse creer(@Valid @RequestBody ContratRequest req) {
        return contratService.creer(req);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ContratResponse modifier(@PathVariable Long id, @Valid @RequestBody ContratRequest req) {
        return contratService.modifier(id, req);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimer(@PathVariable Long id) {
        contratService.supprimer(id);
    }

    @PostMapping("/{id}/renouvellement")
    @PreAuthorize("hasRole('PARTENAIRE')")
    public ContratResponse demanderRenouvellement(@PathVariable Long id,
                                                  @RequestBody(required = false) DemandeRenouvellementRequest req) {
        return contratService.demanderRenouvellement(id, req);
    }

    @PatchMapping("/{id}/renouvellement/accepter")
    @PreAuthorize("hasRole('ADMIN')")
    public ContratResponse accepter(@PathVariable Long id, @Valid @RequestBody RenouvellementDecisionRequest req) {
        return contratService.accepterRenouvellement(id, req);
    }

    @PatchMapping("/{id}/renouvellement/refuser")
    @PreAuthorize("hasRole('ADMIN')")
    public ContratResponse refuser(@PathVariable Long id) {
        return contratService.refuserRenouvellement(id);
    }
}
