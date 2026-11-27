package com.emit.partenariat.dto;

import com.emit.partenariat.entity.AlerteContrat;
import com.emit.partenariat.entity.Contrat;
import com.emit.partenariat.enums.StatutContrat;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;

public final class ContratDtos {
    private ContratDtos() {
    }

    public record ContratRequest(@NotNull Long idPartenaire, String objet,
                                 @NotNull LocalDate dateDebut, @NotNull LocalDate dateFin,
                                 StatutContrat statut) {
    }

    /** Formulaire de demande de renouvellement (la signature électronique est hors périmètre). */
    public record DemandeRenouvellementRequest(String motif) {
    }

    public record RenouvellementDecisionRequest(@NotNull LocalDate nouvelleDateFin) {
    }

    public record ContratResponse(Long id, Long idPartenaire, String nomPartenaire, String objet,
                                  LocalDate dateDebut, LocalDate dateFin, StatutContrat statut,
                                  LocalDate dateDemandeRenouvellement, String motifRenouvellement,
                                  long joursRestants) {
        public static ContratResponse from(Contrat c) {
            return new ContratResponse(c.getId(), c.getPartenaire().getId(), c.getPartenaire().getNomEntreprise(),
                    c.getObjet(), c.getDateDebut(), c.getDateFin(), c.getStatut(),
                    c.getDateDemandeRenouvellement(), c.getMotifRenouvellement(),
                    ChronoUnit.DAYS.between(LocalDate.now(), c.getDateFin()));
        }
    }

    public record AlerteResponse(Long id, Long idContrat, Long idPartenaire, String nomPartenaire,
                                 LocalDate dateFinContrat, String message, LocalDateTime dateAlerte,
                                 boolean traitee, LocalDateTime dateTraitement) {
        public static AlerteResponse from(AlerteContrat a) {
            Contrat c = a.getContrat();
            return new AlerteResponse(a.getId(), c.getId(), c.getPartenaire().getId(),
                    c.getPartenaire().getNomEntreprise(), c.getDateFin(), a.getMessage(), a.getDateAlerte(),
                    a.isTraitee(), a.getDateTraitement());
        }
    }
}
