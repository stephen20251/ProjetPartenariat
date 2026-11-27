package com.emit.partenariat.controller;

import com.emit.partenariat.dto.AdminUtilisateurDtos.CreationUtilisateurRequest;
import com.emit.partenariat.dto.AdminUtilisateurDtos.EtatUtilisateurRequest;
import com.emit.partenariat.dto.AdminUtilisateurDtos.UtilisateurAdminResponse;
import com.emit.partenariat.service.AdminUtilisateurService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/utilisateurs")
@RequiredArgsConstructor
@Tag(name = "Administration des utilisateurs")
@PreAuthorize("hasRole('ADMIN')")
public class AdminUtilisateurController {

    private final AdminUtilisateurService adminUtilisateurService;

    @GetMapping
    public List<UtilisateurAdminResponse> lister() {
        return adminUtilisateurService.lister();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public UtilisateurAdminResponse creer(@Valid @RequestBody CreationUtilisateurRequest req) {
        return adminUtilisateurService.creer(req);
    }

    @PatchMapping("/{id}/actif")
    public UtilisateurAdminResponse changerEtat(
            @PathVariable Long id,
            @Valid @RequestBody EtatUtilisateurRequest req) {
        return adminUtilisateurService.changerEtat(id, req.actif());
    }
}
