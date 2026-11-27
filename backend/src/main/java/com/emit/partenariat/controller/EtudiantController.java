package com.emit.partenariat.controller;

import com.emit.partenariat.dto.EtudiantDtos.*;
import com.emit.partenariat.service.EtudiantService;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.MediaTypeFactory;
import org.springframework.web.multipart.MultipartFile;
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
@RequestMapping("/api/etudiants")
@RequiredArgsConstructor
@Tag(name = "Étudiants")
public class EtudiantController {

    private final EtudiantService etudiantService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<EtudiantResponse> lister(@RequestParam(required = false) Long idCompetence) {
        return etudiantService.lister(idCompetence);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','PARTENAIRE')")
    public EtudiantResponse get(@PathVariable Long id) {
        return etudiantService.get(id);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public EtudiantResponse modifier(@PathVariable Long id, @Valid @RequestBody EtudiantUpdateRequest req) {
        return etudiantService.modifier(id, req);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimer(@PathVariable Long id) {
        etudiantService.supprimer(id);
    }

    @GetMapping("/{id}/cv")
    @PreAuthorize("hasAnyRole('ADMIN','ETUDIANT')")
    public ResponseEntity<Resource> cv(@PathVariable Long id) {
        Resource r = etudiantService.cv(id);
        return ResponseEntity.ok()
                .contentType(MediaTypeFactory.getMediaType(r).orElse(MediaType.APPLICATION_OCTET_STREAM))
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + r.getFilename() + "\"")
                .body(r);
    }

    // ---------- Espace de l'étudiant connecté ----------

    @GetMapping("/me")
    @PreAuthorize("hasRole('ETUDIANT')")
    public EtudiantResponse moi() {
        return etudiantService.moi();
    }

    @PutMapping("/me")
    @PreAuthorize("hasRole('ETUDIANT')")
    public EtudiantResponse modifierMoi(@Valid @RequestBody EtudiantUpdateRequest req) {
        return etudiantService.modifierMoi(req);
    }

    @PutMapping("/me/competences")
    @PreAuthorize("hasRole('ETUDIANT')")
    public EtudiantResponse competences(@Valid @RequestBody CompetencesRequest req) {
        return etudiantService.majCompetences(req);
    }

    @PostMapping(value = "/me/cv", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('ETUDIANT')")
    public CvUploadResponse deposerCv(@RequestParam("fichier") MultipartFile fichier) {
        return etudiantService.deposerCv(fichier);
    }

    @GetMapping("/me/matching/projets")
    @PreAuthorize("hasRole('ETUDIANT')")
    public List<MatchResponse> projetsCorrespondants() {
        return etudiantService.projetsCorrespondants();
    }

    @GetMapping("/me/matching/offres")
    @PreAuthorize("hasRole('ETUDIANT')")
    public List<MatchResponse> offresCorrespondantes() {
        return etudiantService.offresCorrespondantes();
    }
}
