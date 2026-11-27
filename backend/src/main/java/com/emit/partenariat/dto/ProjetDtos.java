package com.emit.partenariat.dto;

import com.emit.partenariat.dto.CommonDtos.CompetenceResponse;
import com.emit.partenariat.dto.CommonDtos.ResponsableResponse;
import com.emit.partenariat.entity.Projet;
import com.emit.partenariat.enums.StatutProjet;
import com.emit.partenariat.enums.TypeProjet;
import jakarta.validation.constraints.NotBlank;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

public final class ProjetDtos {
    private ProjetDtos() {
    }

    /** idPartenaire est obligatoire pour l'admin, ignoré pour un partenaire (son propre id est utilisé). */
    public record ProjetRequest(@NotBlank String titre, String description, Long idPartenaire,
                                LocalDate dateDebut, LocalDate dateFin,
                                Set<Long> competencesRequises, Long idResponsable, TypeProjet type) {
    }

    public record RejetRequest(String motif) {
    }

    public record ProjetResponse(Long id, String titre, String description, TypeProjet type, Long idPartenaire,
                                 String nomPartenaire, StatutProjet statut, int tauxAvancement,
                                 LocalDate dateDebut, LocalDate dateFin, LocalDateTime dateCloture,
                                 List<CompetenceResponse> competencesRequises, ResponsableResponse responsable,
                                 Long idEquipe) {
        public static ProjetResponse from(Projet p, Long idEquipe) {
            return new ProjetResponse(p.getId(), p.getTitre(), p.getDescription(),
                    p.getType() == null ? TypeProjet.PROJET : p.getType(), p.getPartenaire().getId(),
                    p.getPartenaire().getNomEntreprise(), p.getStatut(), p.getTauxAvancement(),
                    p.getDateDebut(), p.getDateFin(), p.getDateCloture(),
                    CompetenceResponse.list(p.getCompetencesRequises()),
                    ResponsableResponse.from(p.getResponsable()), idEquipe);
        }
    }

    public record AvancementResponse(Long idProjet, int tauxAvancement, long totalTaches, long aFaire,
                                     long enCours, long terminees) {
    }
}
