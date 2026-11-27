package com.emit.partenariat.service;

import com.emit.partenariat.dto.DashboardDtos.*;
import com.emit.partenariat.entity.Partenaire;
import com.emit.partenariat.entity.Projet;
import com.emit.partenariat.enums.*;
import com.emit.partenariat.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@Transactional
@RequiredArgsConstructor
public class DashboardService {

    private final PartenaireRepository partenaireRepository;
    private final EtudiantRepository etudiantRepository;
    private final ProjetRepository projetRepository;
    private final ContratRepository contratRepository;
    private final AlerteContratRepository alerteRepository;
    private final EquipeRepository equipeRepository;
    private final TacheRepository tacheRepository;
    private final EvaluationRepository evaluationRepository;
    private final PartenaireService partenaireService;
    private final ProjetService projetService;

    @Value("${app.contrats.alerte-jours}")
    private int joursAlerte;

    public DashboardResponse global() {
        partenaireService.recalculerTousLesStatuts();

        Map<String, Long> projetsParStatut = new LinkedHashMap<>();
        Arrays.stream(StatutProjet.values()).forEach(s -> projetsParStatut.put(s.name(), projetRepository.countByStatut(s)));
        Map<String, Long> contratsParStatut = new LinkedHashMap<>();
        Arrays.stream(StatutContrat.values()).forEach(s -> contratsParStatut.put(s.name(), contratRepository.countByStatut(s)));
        Map<String, Long> tachesParStatut = new LinkedHashMap<>();
        Arrays.stream(StatutTache.values()).forEach(s -> tachesParStatut.put(s.name(), tacheRepository.countByStatut(s)));

        double avancementMoyen = projetRepository.findByStatut(StatutProjet.EN_COURS).stream()
                .mapToInt(Projet::getTauxAvancement).average().orElse(0);
        LocalDate today = LocalDate.now();
        long expirantBientot = contratRepository.findByStatutInAndDateFinBetween(
                List.of(StatutContrat.ACTIF, StatutContrat.RENOUVELLEMENT_DEMANDE), today, today.plusDays(joursAlerte)).size();
        long etudiantsAvecCv = etudiantRepository.findAll().stream().filter(e -> e.getCheminCV() != null).count();

        return new DashboardResponse(
                partenaireRepository.count(),
                partenaireRepository.countByStatut(StatutPartenaire.ACTIF),
                partenaireRepository.countByStatut(StatutPartenaire.INACTIF),
                etudiantRepository.count(), etudiantsAvecCv,
                projetRepository.count(), projetsParStatut, Math.round(avancementMoyen * 10) / 10.0,
                contratRepository.count(), contratsParStatut, expirantBientot,
                alerteRepository.countByTraiteeFalse(), equipeRepository.count(),
                tachesParStatut, tacheRepository.countByDateEcheanceBeforeAndStatutNot(today, StatutTache.TERMINE),
                projetRepository.countByStatut(StatutProjet.EN_ATTENTE));
    }

    /** Suivi des projets par partenaire. */
    @Transactional(readOnly = true)
    public List<ProjetsPartenaireResponse> projetsParPartenaire() {
        return partenaireRepository.findAll().stream().map(this::suivi).toList();
    }

    private ProjetsPartenaireResponse suivi(Partenaire p) {
        List<Projet> projets = projetRepository.findByPartenaireId(p.getId());
        Double note = evaluationRepository.findByPartenaireId(p.getId()).stream().mapToInt(e -> e.getNote())
                .average().stream().boxed().findFirst().orElse(null);
        return new ProjetsPartenaireResponse(p.getId(), p.getNomEntreprise(), p.getStatut().name(), projets.size(),
                projets.stream().filter(x -> x.getStatut() == StatutProjet.EN_COURS).count(),
                projets.stream().filter(x -> x.getStatut() == StatutProjet.TERMINE).count(),
                Math.round(projets.stream().filter(x -> x.getStatut() == StatutProjet.EN_COURS)
                        .mapToInt(Projet::getTauxAvancement).average().orElse(0) * 10) / 10.0,
                note, projets.stream().map(projetService::toResponse).toList());
    }
}
