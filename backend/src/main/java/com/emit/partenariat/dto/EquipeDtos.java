package com.emit.partenariat.dto;

import com.emit.partenariat.entity.Equipe;
import com.emit.partenariat.entity.MembreEquipe;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.List;

public final class EquipeDtos {
    private EquipeDtos() {
    }

    public record EquipeRequest(@NotNull Long idProjet, @NotBlank String nomEquipe) {
    }

    public record EquipeUpdateRequest(@NotBlank String nomEquipe) {
    }

    /** RG8 : forcer=true permet à l'admin d'outrepasser l'absence de compétence commune. */
    public record MembreRequest(@NotNull Long idEtudiant, String role, boolean forcer) {
    }

    public record MembreResponse(Long idEtudiant, String numeroMatricule, String nom, String prenom, String role) {
        public static MembreResponse from(MembreEquipe m) {
            return new MembreResponse(m.getEtudiant().getId(), m.getEtudiant().getNumeroMatricule(),
                    m.getEtudiant().getNom(), m.getEtudiant().getPrenom(), m.getRole());
        }
    }

    public record EquipeResponse(Long id, String nomEquipe, Long idProjet, String titreProjet,
                                 LocalDate dateCreation, List<MembreResponse> membres) {
        public static EquipeResponse from(Equipe e) {
            return new EquipeResponse(e.getId(), e.getNomEquipe(), e.getProjet().getId(), e.getProjet().getTitre(),
                    e.getDateCreation(), e.getMembres().stream().map(MembreResponse::from).toList());
        }
    }
}
