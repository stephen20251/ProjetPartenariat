package com.emit.partenariat.dto;

import com.emit.partenariat.entity.Tache;
import com.emit.partenariat.enums.StatutTache;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public final class TacheDtos {
    private TacheDtos() {
    }

    public record TacheRequest(@NotNull Long idProjet, Long idEtudiant, @NotBlank String titre,
                               String description, StatutTache statut, LocalDate dateEcheance) {
    }

    public record StatutTacheRequest(@NotNull StatutTache statut) {
    }

    public record TacheResponse(Long id, Long idProjet, String titreProjet, Long idEtudiant, String nomEtudiant,
                                String titre, String description, StatutTache statut, LocalDate dateEcheance,
                                boolean enRetard) {
        public static TacheResponse from(Tache t) {
            var e = t.getEtudiant();
            boolean retard = t.getDateEcheance() != null && t.getStatut() != StatutTache.TERMINE
                    && t.getDateEcheance().isBefore(LocalDate.now());
            return new TacheResponse(t.getId(), t.getProjet().getId(), t.getProjet().getTitre(),
                    e == null ? null : e.getId(), e == null ? null : e.getPrenom() + " " + e.getNom(),
                    t.getTitre(), t.getDescription(), t.getStatut(), t.getDateEcheance(), retard);
        }
    }
}
