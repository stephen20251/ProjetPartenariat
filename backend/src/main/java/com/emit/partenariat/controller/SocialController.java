package com.emit.partenariat.controller;

import com.emit.partenariat.dto.SocialDtos.*;
import com.emit.partenariat.service.SocialService;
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
@RequestMapping("/api/social")
@RequiredArgsConstructor
@Tag(name = "Réseau social interne")
public class SocialController {

    private final SocialService socialService;

    // Publications
    @GetMapping("/publications")
    @PreAuthorize("hasAnyRole('ADMIN','ETUDIANT')")
    public List<PublicationResponse> fil(@RequestParam(required = false) Long idAuteur) {
        return socialService.fil(idAuteur);
    }

    @PostMapping("/publications")
    @PreAuthorize("hasRole('ETUDIANT')")
    @ResponseStatus(HttpStatus.CREATED)
    public PublicationResponse publier(@Valid @RequestBody PublicationRequest req) {
        return socialService.publier(req);
    }

    @PutMapping("/publications/{id}")
    @PreAuthorize("hasRole('ETUDIANT')")
    public PublicationResponse modifier(@PathVariable Long id, @Valid @RequestBody PublicationRequest req) {
        return socialService.modifierPublication(id, req);
    }

    @DeleteMapping("/publications/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','ETUDIANT')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimer(@PathVariable Long id) {
        socialService.supprimerPublication(id);
    }

    // Commentaires
    @GetMapping("/publications/{id}/commentaires")
    @PreAuthorize("hasAnyRole('ADMIN','ETUDIANT')")
    public List<CommentaireResponse> commentaires(@PathVariable Long id) {
        return socialService.commentaires(id);
    }

    @PostMapping("/publications/{id}/commentaires")
    @PreAuthorize("hasRole('ETUDIANT')")
    @ResponseStatus(HttpStatus.CREATED)
    public CommentaireResponse commenter(@PathVariable Long id, @Valid @RequestBody CommentaireRequest req) {
        return socialService.commenter(id, req);
    }

    @DeleteMapping("/commentaires/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','ETUDIANT')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimerCommentaire(@PathVariable Long id) {
        socialService.supprimerCommentaire(id);
    }

    // Connexions
    @GetMapping("/connexions")
    @PreAuthorize("hasRole('ETUDIANT')")
    public List<ConnexionResponse> mesConnexions() {
        return socialService.mesConnexions();
    }

    @GetMapping("/connexions/demandes")
    @PreAuthorize("hasRole('ETUDIANT')")
    public List<ConnexionResponse> demandesRecues() {
        return socialService.demandesRecues();
    }

    @PostMapping("/connexions")
    @PreAuthorize("hasRole('ETUDIANT')")
    @ResponseStatus(HttpStatus.CREATED)
    public ConnexionResponse demander(@Valid @RequestBody ConnexionRequest req) {
        return socialService.demanderConnexion(req);
    }

    @PatchMapping("/connexions/{id}/accepter")
    @PreAuthorize("hasRole('ETUDIANT')")
    public ConnexionResponse accepter(@PathVariable Long id) {
        return socialService.repondre(id, true);
    }

    @PatchMapping("/connexions/{id}/refuser")
    @PreAuthorize("hasRole('ETUDIANT')")
    public ConnexionResponse refuser(@PathVariable Long id) {
        return socialService.repondre(id, false);
    }

    @DeleteMapping("/connexions/{id}")
    @PreAuthorize("hasRole('ETUDIANT')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimerConnexion(@PathVariable Long id) {
        socialService.supprimerConnexion(id);
    }

    // Profils
    @GetMapping("/profils/{idEtudiant}")
    @PreAuthorize("hasAnyRole('ADMIN','ETUDIANT')")
    public ProfilResponse profil(@PathVariable Long idEtudiant) {
        return socialService.profil(idEtudiant);
    }

    @GetMapping("/etudiants")
    @PreAuthorize("hasAnyRole('ADMIN','ETUDIANT')")
    public List<AuteurResponse> rechercher(@RequestParam(required = false) String q) {
        return socialService.rechercher(q);
    }
}
