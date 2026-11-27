package com.emit.partenariat.dto;

import com.emit.partenariat.entity.Etudiant;
import com.emit.partenariat.entity.Partenaire;
import com.emit.partenariat.entity.Utilisateur;
import com.emit.partenariat.enums.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public final class AdminUtilisateurDtos {
    private AdminUtilisateurDtos() {
    }

    public record CreationUtilisateurRequest(
            @NotNull Role role,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 6) String motDePasse,
            String nom,
            String prenom,
            String numeroMatricule,
            String filiere,
            String niveau,
            String nomEntreprise,
            String secteur,
            String telephone,
            String adresse,
            String description) {
    }

    public record EtatUtilisateurRequest(@NotNull Boolean actif) {
    }

    public record UtilisateurAdminResponse(
            Long id,
            String login,
            String email,
            Role role,
            String nomAffiche,
            boolean actif,
            LocalDateTime dateCreation,
            Long idPartenaire,
            Long idEtudiant,
            String numeroMatricule) {
        public static UtilisateurAdminResponse from(
                Utilisateur utilisateur,
                Partenaire partenaire,
                Etudiant etudiant) {
            String email = switch (utilisateur.getRole()) {
                case ADMIN -> utilisateur.getLogin();
                case PARTENAIRE -> partenaire == null
                        ? utilisateur.getLogin()
                        : partenaire.getContactEmail();
                case ETUDIANT -> etudiant == null
                        ? utilisateur.getLogin()
                        : etudiant.getEmail();
            };
            return new UtilisateurAdminResponse(
                    utilisateur.getId(),
                    utilisateur.getLogin(),
                    email,
                    utilisateur.getRole(),
                    utilisateur.getNomAffiche(),
                    utilisateur.isActif(),
                    utilisateur.getDateCreation(),
                    partenaire == null ? null : partenaire.getId(),
                    etudiant == null ? null : etudiant.getId(),
                    etudiant == null ? null : etudiant.getNumeroMatricule());
        }
    }
}
