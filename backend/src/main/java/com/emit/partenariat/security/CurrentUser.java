package com.emit.partenariat.security;

import com.emit.partenariat.entity.Etudiant;
import com.emit.partenariat.entity.Partenaire;
import com.emit.partenariat.entity.Utilisateur;
import com.emit.partenariat.enums.Role;
import com.emit.partenariat.exception.ForbiddenException;
import com.emit.partenariat.exception.NotFoundException;
import com.emit.partenariat.repository.EtudiantRepository;
import com.emit.partenariat.repository.PartenaireRepository;
import com.emit.partenariat.repository.UtilisateurRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

/** Accès à l'utilisateur connecté et au profil métier associé (Partenaire / Étudiant). */
@Component
@RequiredArgsConstructor
public class CurrentUser {

    private final UtilisateurRepository utilisateurRepository;
    private final PartenaireRepository partenaireRepository;
    private final EtudiantRepository etudiantRepository;

    public UtilisateurPrincipal principal() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof UtilisateurPrincipal p)) {
            throw new ForbiddenException("Authentification requise");
        }
        return p;
    }

    public Long id() {
        return principal().getId();
    }

    public Role role() {
        return principal().getRole();
    }

    public boolean isAdmin() {
        return role() == Role.ADMIN;
    }

    public Utilisateur utilisateur() {
        return utilisateurRepository.findById(id()).orElseThrow(() -> NotFoundException.of("Utilisateur", id()));
    }

    public Partenaire partenaire() {
        return partenaireRepository.findByUtilisateurId(id())
                .orElseThrow(() -> new ForbiddenException("Aucun profil partenaire associé à ce compte"));
    }

    public Etudiant etudiant() {
        return etudiantRepository.findByUtilisateurId(id())
                .orElseThrow(() -> new ForbiddenException("Aucun profil étudiant associé à ce compte"));
    }
}
