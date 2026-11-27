package com.emit.partenariat.dto;

import com.emit.partenariat.entity.Evaluation;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public final class EvaluationDtos {
    private EvaluationDtos() {
    }

    public record EvaluationRequest(@NotNull Long idProjet, @Min(1) @Max(5) int note, String commentaire) {
    }

    public record EvaluationResponse(Long id, Long idProjet, String titreProjet, Long idPartenaire,
                                     String nomPartenaire, int note, String commentaire, LocalDate date) {
        public static EvaluationResponse from(Evaluation e) {
            return new EvaluationResponse(e.getId(), e.getProjet().getId(), e.getProjet().getTitre(),
                    e.getPartenaire().getId(), e.getPartenaire().getNomEntreprise(), e.getNote(),
                    e.getCommentaire(), e.getDate());
        }
    }
}
