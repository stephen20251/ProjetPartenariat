package com.emit.partenariat.dto;

import com.emit.partenariat.dto.CommonDtos.CompetenceResponse;
import com.emit.partenariat.entity.Etudiant;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.List;
import java.util.Set;

public final class EtudiantDtos {
    private EtudiantDtos() {
    }

    public record EtudiantUpdateRequest(@NotBlank String nom, @NotBlank String prenom, @NotBlank @Email String email,
                                        String filiere, String niveau, String bio) {
    }

    public record CompetencesRequest(@NotNull Set<Long> competences) {
    }

    public record EtudiantResponse(Long id, String numeroMatricule, String nom, String prenom, String email,
                                   String filiere, String niveau, String bio, boolean cvDepose,
                                   List<CompetenceResponse> competences, Long idUtilisateur) {
        public static EtudiantResponse from(Etudiant e) {
            return new EtudiantResponse(e.getId(), e.getNumeroMatricule(), e.getNom(), e.getPrenom(), e.getEmail(),
                    e.getFiliere(), e.getNiveau(), e.getBio(), e.getCheminCV() != null,
                    CompetenceResponse.list(e.getCompetences()),
                    e.getUtilisateur() == null ? null : e.getUtilisateur().getId());
        }
    }

    /** Résultat du dépôt de CV : compétences détectées automatiquement (RG4). */
    public record CvUploadResponse(String nomFichier, List<CompetenceResponse> competencesDetectees,
                                   List<CompetenceResponse> competencesEtudiant) {
    }

    /** Projet, offre ou étudiant proposé par le matching, avec son score. */
    public record MatchResponse(Long id, String titre, String type, int score,
                                List<String> competencesCommunes, List<String> competencesManquantes) {
    }
}
