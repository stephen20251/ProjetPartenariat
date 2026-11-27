package com.emit.partenariat.dto;

import java.util.List;
import java.util.Map;

public final class DashboardDtos {
    private DashboardDtos() {
    }

    public record DashboardResponse(
            long totalPartenaires, long partenairesActifs, long partenairesInactifs,
            long totalEtudiants, long etudiantsAvecCV,
            long totalProjets, Map<String, Long> projetsParStatut, double avancementMoyenProjetsEnCours,
            long totalContrats, Map<String, Long> contratsParStatut, long contratsExpirantBientot,
            long alertesNonTraitees, long totalEquipes,
            Map<String, Long> tachesParStatut, long tachesEnRetard,
            long propositionsEnAttente) {
    }

    public record ProjetsPartenaireResponse(Long idPartenaire, String nomPartenaire, String statutPartenaire,
                                            long nombreProjets, long projetsEnCours, long projetsTermines,
                                            double avancementMoyen, Double noteMoyenne,
                                            List<ProjetDtos.ProjetResponse> projets) {
    }
}
