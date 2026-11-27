package com.emit.partenariat.dto;

import com.emit.partenariat.entity.Partenaire;
import com.emit.partenariat.enums.StatutPartenaire;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public final class PartenaireDtos {
    private PartenaireDtos() {
    }

    /**
     * Création / modification d'un partenaire. Le mot de passe n'est utilisé qu'à la création
     * par l'admin : s'il est fourni, un compte de connexion est créé (login = contactEmail).
     */
    public record PartenaireRequest(
            @NotBlank String nomEntreprise,
            String secteur,
            @NotBlank @Email String contactEmail,
            String telephone,
            String adresse,
            String description,
            String motDePasse) {
    }

    public record PartenaireResponse(Long id, String nomEntreprise, String secteur, String contactEmail,
                                     String telephone, String adresse, String description,
                                     StatutPartenaire statut, Long idUtilisateur,
                                     long nombreProjets, Double noteMoyenne) {
        public static PartenaireResponse from(Partenaire p, long nombreProjets, Double noteMoyenne) {
            return new PartenaireResponse(p.getId(), p.getNomEntreprise(), p.getSecteur(), p.getContactEmail(),
                    p.getTelephone(), p.getAdresse(), p.getDescription(), p.getStatut(),
                    p.getUtilisateur() == null ? null : p.getUtilisateur().getId(), nombreProjets, noteMoyenne);
        }
    }
}
