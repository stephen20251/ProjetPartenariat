package com.emit.partenariat.dto;

import com.emit.partenariat.enums.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class AuthDtos {
    private AuthDtos() {
    }

    /** Connexion Admin / Partenaire (email + mot de passe). */
    public record LoginRequest(@NotBlank @Email String email, @NotBlank String motDePasse) {
    }

    /** RG1 : connexion Étudiant par numéro matricule. */
    public record EtudiantLoginRequest(@NotBlank String numeroMatricule, @NotBlank String motDePasse) {
    }

    public record EtudiantInscriptionRequest(
            @NotBlank String numeroMatricule,
            @NotBlank String nom,
            @NotBlank String prenom,
            @NotBlank @Email String email,
            String filiere,
            String niveau,
            @NotBlank @Size(min = 6, message = "6 caractères minimum") String motDePasse) {
    }

    public record PartenaireInscriptionRequest(
            @NotBlank String nomEntreprise,
            String secteur,
            @NotBlank @Email String contactEmail,
            String telephone,
            String adresse,
            String description,
            @NotBlank @Size(min = 6, message = "6 caractères minimum") String motDePasse) {
    }

    public record ChangerMotDePasseRequest(@NotBlank String ancien,
                                           @NotBlank @Size(min = 6) String nouveau) {
    }

    public record AuthResponse(String token, String type, long expireDans, UtilisateurResponse utilisateur) {
    }

    public record UtilisateurResponse(Long id, String login, String email, Role role, String nomAffiche,
                                      Long idPartenaire, Long idEtudiant) {
    }
}
