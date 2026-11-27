package com.emit.partenariat.controller;

import com.emit.partenariat.dto.AuthDtos.*;
import com.emit.partenariat.service.AuthService;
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
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "Authentification")
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest req) {
        return authService.login(req);
    }

    @PostMapping("/etudiant/login")
    public AuthResponse loginEtudiant(@Valid @RequestBody EtudiantLoginRequest req) {
        return authService.loginEtudiant(req);
    }

    @PostMapping("/etudiant/inscription")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse inscriptionEtudiant(@Valid @RequestBody EtudiantInscriptionRequest req) {
        return authService.inscriptionEtudiant(req);
    }

    @PostMapping("/partenaire/inscription")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse inscriptionPartenaire(@Valid @RequestBody PartenaireInscriptionRequest req) {
        return authService.inscriptionPartenaire(req);
    }

    @GetMapping("/me")
    public UtilisateurResponse moi() {
        return authService.moi();
    }

    @PutMapping("/mot-de-passe")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changerMotDePasse(@Valid @RequestBody ChangerMotDePasseRequest req) {
        authService.changerMotDePasse(req);
    }
}
