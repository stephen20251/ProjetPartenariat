package com.emit.partenariat.dto;

import com.emit.partenariat.entity.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Set;

public final class CommonDtos {
    private CommonDtos() {
    }

    public record CompetenceRequest(@NotBlank String nom) {
    }

    public record CompetenceResponse(Long id, String nom) {
        public static CompetenceResponse from(Competence c) {
            return new CompetenceResponse(c.getId(), c.getNom());
        }

        public static List<CompetenceResponse> list(Set<Competence> set) {
            return set.stream().sorted(Comparator.comparing(Competence::getNom))
                    .map(CompetenceResponse::from).toList();
        }
    }

    public record ResponsableRequest(@NotBlank String nom, String email, String zoneDeResponsabilite) {
    }

    public record ResponsableResponse(Long id, String nom, String email, String zoneDeResponsabilite) {
        public static ResponsableResponse from(Responsable r) {
            return r == null ? null
                    : new ResponsableResponse(r.getId(), r.getNom(), r.getEmail(), r.getZoneDeResponsabilite());
        }
    }

    public record MatriculesRequest(@NotEmpty List<@NotBlank String> matricules) {
    }

    public record MatriculeResponse(Long id, String numeroMatricule, boolean utilise, LocalDateTime dateAjout) {
        public static MatriculeResponse from(MatriculeAutorise m) {
            return new MatriculeResponse(m.getId(), m.getNumeroMatricule(), m.isUtilise(), m.getDateAjout());
        }
    }

    public record NotificationResponse(Long id, String contenu, boolean lue, LocalDateTime dateCreation) {
        public static NotificationResponse from(Notification n) {
            return new NotificationResponse(n.getId(), n.getContenu(), n.isLue(), n.getDateCreation());
        }
    }

    public record ContactResponse(Long idUtilisateur, String nomAffiche, String role) {
        public static ContactResponse from(Utilisateur u) {
            return new ContactResponse(u.getId(), u.getNomAffiche(), u.getRole().name());
        }
    }
}
