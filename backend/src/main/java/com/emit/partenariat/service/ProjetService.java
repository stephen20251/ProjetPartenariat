package com.emit.partenariat.service;

import com.emit.partenariat.dto.ProjetDtos.*;
import com.emit.partenariat.entity.*;
import com.emit.partenariat.enums.Role;
import com.emit.partenariat.enums.StatutProjet;
import com.emit.partenariat.enums.StatutTache;
import com.emit.partenariat.enums.TypeProjet;
import com.emit.partenariat.exception.BusinessException;
import com.emit.partenariat.exception.ForbiddenException;
import com.emit.partenariat.exception.NotFoundException;
import com.emit.partenariat.repository.*;
import com.emit.partenariat.security.CurrentUser;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Stream;

@Service
@Transactional
@RequiredArgsConstructor
public class ProjetService {

    private final ProjetRepository projetRepository;
    private final EquipeRepository equipeRepository;
    private final MembreEquipeRepository membreRepository;
    private final TacheRepository tacheRepository;
    private final EvaluationRepository evaluationRepository;
    private final PartenaireService partenaireService;
    private final ReferentielService referentielService;
    private final NotificationService notificationService;
    private final CurrentUser currentUser;

    /** Taux d'avancement = tâches terminées / total des tâches (arrondi, 0..100). */
    public static int calculerTaux(long totalTaches, long tachesTerminees) {
        if (totalTaches <= 0) {
            return 0;
        }
        return (int) Math.round(Math.min(tachesTerminees, totalTaches) * 100.0 / totalTaches);
    }

    public Projet projet(Long id) {
        return projetRepository.findById(id).orElseThrow(() -> NotFoundException.of("Projet", id));
    }

    /**
     * Admin : tous ; Partenaire : ses projets ; Étudiant : projets validés (en cours / terminés)
     * ou projets de son équipe.
     */
    public Projet projetAccessible(Long id) {
        Projet p = projet(id);
        switch (currentUser.role()) {
            case ADMIN -> { }
            case PARTENAIRE -> {
                if (!p.getPartenaire().getId().equals(currentUser.partenaire().getId())) {
                    throw new ForbiddenException("Ce projet n'appartient pas à votre organisation");
                }
            }
            case ETUDIANT -> {
                boolean visible = p.getStatut() == StatutProjet.EN_COURS || p.getStatut() == StatutProjet.TERMINE
                        || membreRepository.existsByEquipeProjetIdAndEtudiantId(id, currentUser.etudiant().getId());
                if (!visible) {
                    throw new ForbiddenException("Projet non accessible");
                }
            }
        }
        return p;
    }

    /** Vérifie que l'utilisateur est admin ou partenaire propriétaire du projet. */
    public void verifierGestionnaire(Projet p) {
        if (currentUser.isAdmin()) {
            return;
        }
        if (currentUser.role() == Role.PARTENAIRE
                && p.getPartenaire().getId().equals(currentUser.partenaire().getId())) {
            return;
        }
        throw new ForbiddenException("Seul l'admin ou le partenaire du projet peut effectuer cette action");
    }

    public ProjetResponse toResponse(Projet p) {
        return ProjetResponse.from(p, equipeRepository.findByProjetId(p.getId()).map(Equipe::getId).orElse(null));
    }

    @Transactional(readOnly = true)
    public List<ProjetResponse> lister(StatutProjet statut, Long idPartenaire) {
        Stream<Projet> projets = switch (currentUser.role()) {
            case ADMIN -> (idPartenaire != null ? projetRepository.findByPartenaireId(idPartenaire)
                    : projetRepository.findAll(Sort.by(Sort.Direction.DESC, "id"))).stream();
            case PARTENAIRE -> projetRepository.findByPartenaireId(currentUser.partenaire().getId()).stream();
            case ETUDIANT -> projetRepository.findByStatutIn(List.of(StatutProjet.EN_COURS, StatutProjet.TERMINE))
                    .stream();
        };
        return projets.filter(p -> statut == null || p.getStatut() == statut)
                .sorted(Comparator.comparing(Projet::getId).reversed())
                .map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public ProjetResponse get(Long id) {
        return toResponse(projetAccessible(id));
    }

    /** Historique des projets du partenaire connecté (tous statuts). */
    @Transactional(readOnly = true)
    public List<ProjetResponse> historiquePartenaire() {
        return projetRepository.findByPartenaireId(currentUser.partenaire().getId()).stream()
                .sorted(Comparator.comparing(Projet::getId).reversed()).map(this::toResponse).toList();
    }

    /**
     * Partenaire : proposition de projet (statut EN_ATTENTE, visible par l'admin).
     * Admin : création directe d'un projet validé (statut EN_COURS).
     */
    public ProjetResponse creer(ProjetRequest req) {
        Partenaire partenaire;
        StatutProjet statut;
        if (currentUser.isAdmin()) {
            if (req.idPartenaire() == null) {
                throw new BusinessException("idPartenaire est obligatoire");
            }
            partenaire = partenaireService.partenaire(req.idPartenaire());
            statut = StatutProjet.EN_COURS;
        } else {
            partenaire = currentUser.partenaire();
            statut = StatutProjet.EN_ATTENTE;
        }
        verifierDates(req.dateDebut(), req.dateFin());
        Projet p = Projet.builder().titre(req.titre()).description(req.description()).partenaire(partenaire)
                .type(req.type() != null ? req.type() : TypeProjet.PROJET)
                .statut(statut).dateDebut(req.dateDebut()).dateFin(req.dateFin())
                .competencesRequises(referentielService.competences(req.competencesRequises()))
                .build();
        if (statut == StatutProjet.EN_COURS && p.getDateDebut() == null) {
            p.setDateDebut(LocalDate.now());
        }
        if (req.idResponsable() != null && currentUser.isAdmin()) {
            p.setResponsable(referentielService.responsable(req.idResponsable()));
        }
        p = projetRepository.save(p);
        if (statut == StatutProjet.EN_ATTENTE) {
            notificationService.notifierAdmins("Nouvelle proposition de projet « " + p.getTitre() + " » par "
                    + partenaire.getNomEntreprise());
        }
        return toResponse(p);
    }

    public ProjetResponse modifier(Long id, ProjetRequest req) {
        Projet p = projet(id);
        verifierGestionnaire(p);
        if (!currentUser.isAdmin() && p.getStatut() != StatutProjet.EN_ATTENTE) {
            throw new BusinessException("Un projet validé ne peut plus être modifié par le partenaire");
        }
        verifierDates(req.dateDebut(), req.dateFin());
        p.setTitre(req.titre());
        p.setDescription(req.description());
        if (req.type() != null) {
            p.setType(req.type());
        }
        p.setDateDebut(req.dateDebut());
        p.setDateFin(req.dateFin());
        if (req.competencesRequises() != null) {
            p.setCompetencesRequises(referentielService.competences(req.competencesRequises()));
        }
        if (currentUser.isAdmin()) {
            if (req.idPartenaire() != null) {
                p.setPartenaire(partenaireService.partenaire(req.idPartenaire()));
            }
            p.setResponsable(req.idResponsable() == null ? null : referentielService.responsable(req.idResponsable()));
        }
        return toResponse(p);
    }

    public void supprimer(Long id) {
        Projet p = projet(id);
        verifierGestionnaire(p);
        if (!currentUser.isAdmin() && p.getStatut() != StatutProjet.EN_ATTENTE) {
            throw new BusinessException("Seules les propositions en attente peuvent être retirées par le partenaire");
        }
        tacheRepository.deleteAll(tacheRepository.findByProjetId(id));
        equipeRepository.findByProjetId(id).ifPresent(equipeRepository::delete);
        evaluationRepository.findByProjetId(id).ifPresent(evaluationRepository::delete);
        Partenaire partenaire = p.getPartenaire();
        projetRepository.delete(p);
        projetRepository.flush();
        partenaireService.recalculerStatut(partenaire);
    }

    /** Admin : validation d'une proposition → EN_COURS. */
    public ProjetResponse valider(Long id) {
        Projet p = projet(id);
        if (p.getStatut() != StatutProjet.EN_ATTENTE) {
            throw new BusinessException("Seul un projet en attente peut être validé");
        }
        p.setStatut(StatutProjet.EN_COURS);
        if (p.getDateDebut() == null) {
            p.setDateDebut(LocalDate.now());
        }
        notifierPartenaire(p, "Votre proposition « " + p.getTitre() + " » a été validée");
        return toResponse(p);
    }

    public ProjetResponse rejeter(Long id, RejetRequest req) {
        Projet p = projet(id);
        if (p.getStatut() != StatutProjet.EN_ATTENTE) {
            throw new BusinessException("Seul un projet en attente peut être rejeté");
        }
        p.setStatut(StatutProjet.REJETE);
        String motif = req != null && req.motif() != null ? " : " + req.motif() : "";
        notifierPartenaire(p, "Votre proposition « " + p.getTitre() + " » a été rejetée" + motif);
        return toResponse(p);
    }

    /** Admin : clôture effective du projet (débloque l'évaluation — RG6 — et met à jour RG2). */
    public ProjetResponse cloturer(Long id) {
        Projet p = projet(id);
        if (p.getStatut() != StatutProjet.EN_COURS) {
            throw new BusinessException("Seul un projet en cours peut être clôturé");
        }
        p.setStatut(StatutProjet.TERMINE);
        p.setTauxAvancement(100);
        p.setDateCloture(LocalDateTime.now());
        if (p.getDateFin() == null) {
            p.setDateFin(LocalDate.now());
        }
        projetRepository.flush();
        partenaireService.recalculerStatut(p.getPartenaire());
        notifierPartenaire(p, "Le projet « " + p.getTitre() + " » est clôturé. Vous pouvez maintenant l'évaluer.");
        return toResponse(p);
    }

    public ProjetResponse affecterResponsable(Long id, Long idResponsable) {
        Projet p = projet(id);
        p.setResponsable(idResponsable == null ? null : referentielService.responsable(idResponsable));
        return toResponse(p);
    }

    @Transactional(readOnly = true)
    public AvancementResponse avancement(Long id) {
        Projet p = projetAccessible(id);
        long total = tacheRepository.countByProjetId(id);
        long aFaire = tacheRepository.countByProjetIdAndStatut(id, StatutTache.A_FAIRE);
        long enCours = tacheRepository.countByProjetIdAndStatut(id, StatutTache.EN_COURS);
        long terminees = tacheRepository.countByProjetIdAndStatut(id, StatutTache.TERMINE);
        return new AvancementResponse(id, p.getTauxAvancement(), total, aFaire, enCours, terminees);
    }

    /** Recalcule et enregistre le taux d'avancement à partir des tâches. */
    public void recalculerAvancement(Projet p) {
        if (p.getStatut() == StatutProjet.TERMINE) {
            return;
        }
        tacheRepository.flush();
        p.setTauxAvancement(calculerTaux(tacheRepository.countByProjetId(p.getId()),
                tacheRepository.countByProjetIdAndStatut(p.getId(), StatutTache.TERMINE)));
    }

    private void notifierPartenaire(Projet p, String msg) {
        if (p.getPartenaire().getUtilisateur() != null) {
            notificationService.notifier(p.getPartenaire().getUtilisateur(), msg);
        }
    }

    private static void verifierDates(LocalDate debut, LocalDate fin) {
        if (debut != null && fin != null && fin.isBefore(debut)) {
            throw new BusinessException("La date de fin doit être postérieure à la date de début");
        }
    }
}
