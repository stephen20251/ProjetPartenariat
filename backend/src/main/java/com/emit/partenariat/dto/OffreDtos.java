package com.emit.partenariat.dto;

import com.emit.partenariat.dto.CommonDtos.CompetenceResponse;
import com.emit.partenariat.entity.Offre;
import com.emit.partenariat.enums.TypeOffre;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;

public final class OffreDtos {
    private OffreDtos() {
    }

    public record OffreRequest(Long idPartenaire, @NotBlank String titre, String description,
                               @NotNull TypeOffre type, Set<Long> competencesRequises) {
    }

    public record OffreResponse(Long id, Long idPartenaire, String nomPartenaire, String titre, String description,
                                TypeOffre type, LocalDate datePublication,
                                List<CompetenceResponse> competencesRequises) {
        public static OffreResponse from(Offre o) {
            return new OffreResponse(o.getId(), o.getPartenaire().getId(), o.getPartenaire().getNomEntreprise(),
                    o.getTitre(), o.getDescription(), o.getType(), o.getDatePublication(),
                    CompetenceResponse.list(o.getCompetencesRequises()));
        }
    }
}
