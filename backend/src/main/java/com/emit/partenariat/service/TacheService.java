package com.emit.partenariat.service;

import com.emit.partenariat.dto.TacheDtos.*;
import com.emit.partenariat.entity.Etudiant;
import com.emit.partenariat.entity.Projet;
import com.emit.partenariat.entity.Tache;
import com.emit.partenariat.enums.Role;
import com.emit.partenariat.enums.StatutProjet;
import com.emit.partenariat.enums.StatutTache;
import com.emit.partenariat.exception.BusinessException;
import com.emit.partenariat.exception.ForbiddenException;
import com.emit.partenariat.exception.NotFoundException;
import com.emit.partenariat.repository.EtudiantRepository;
import com.emit.partenariat.repository.TacheRepository;
import com.emit.partenariat.security.CurrentUser;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;

@Service
@Transactional
@RequiredArgsConstructor
public class TacheService {

    private final TacheRepository tacheRepository;
    private final EtudiantRepository etudiantRepository;
    private final ProjetService projetService;
    private final EquipeService equipeService;
    private final NotificationService notificationService;
    private final CurrentUser currentUser;

    private Tache tache(Long id) {
        return tacheRepository.findById(id).orElseThrow(() -> NotFoundException.of("Tâche", id));
    }

    @Transactional(readOnly = true)
    public List<TacheResponse> parProjet(Long idProjet) {
        projetService.projetAccessible(idProjet);
        equipeService.verifierAccesEtudiant(idProjet);
        return tacheRepository.findByProjetId(idProjet).stream()
                .sorted(Comparator.comparing(Tache::getId)).map(TacheResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<TacheResponse> mesTaches() {
        return tacheRepository.findByEtudiantId(currentUser.etudiant().getId()).stream()
                .sorted(Comparator.comparing(Tache::getDateEcheance, Comparator.nullsLast(Comparator.naturalOrder())))
                .map(TacheResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public TacheResponse get(Long id) {
        Tache t = tache(id);
        projetService.projetAccessible(t.getProjet().getId());
        equipeService.verifierAccesEtudiant(t.getProjet().getId());
        return TacheResponse.from(t);
    }

    public TacheResponse creer(TacheRequest req) {
        Projet p = projetService.projet(req.idProjet());
        if (p.getStatut() != StatutProjet.EN_COURS) {
            throw new BusinessException("Les tâches ne peuvent être créées que pour un projet en cours");
        }
        Tache t = Tache.builder().projet(p).titre(req.titre()).description(req.description())
                .statut(req.statut() != null ? req.statut() : StatutTache.A_FAIRE)
                .dateEcheance(req.dateEcheance())
                .etudiant(assignable(p, req.idEtudiant()))
                .build();
        t = tacheRepository.save(t);
        projetService.recalculerAvancement(p);
        notifierAssigne(t);
        return TacheResponse.from(t);
    }

    public TacheResponse modifier(Long id, TacheRequest req) {
        Tache t = tache(id);
        Etudiant ancien = t.getEtudiant();
        t.setTitre(req.titre());
        t.setDescription(req.description());
        t.setDateEcheance(req.dateEcheance());
        if (req.statut() != null) {
            t.setStatut(req.statut());
        }
        t.setEtudiant(assignable(t.getProjet(), req.idEtudiant()));
        projetService.recalculerAvancement(t.getProjet());
        if (t.getEtudiant() != null && t.getEtudiant() != ancien) {
            notifierAssigne(t);
        }
        return TacheResponse.from(t);
    }

    /** RG5 : passage À faire / En cours / Terminé (admin ou étudiant assigné). */
    public TacheResponse changerStatut(Long id, StatutTacheRequest req) {
        Tache t = tache(id);
        if (currentUser.role() == Role.ETUDIANT) {
            if (t.getEtudiant() == null || !t.getEtudiant().getId().equals(currentUser.etudiant().getId())) {
                throw new ForbiddenException("Cette tâche ne vous est pas assignée");
            }
        } else if (!currentUser.isAdmin()) {
            throw new ForbiddenException("Action réservée à l'admin ou à l'étudiant assigné");
        }
        if (t.getProjet().getStatut() == StatutProjet.TERMINE) {
            throw new BusinessException("Le projet est clôturé");
        }
        t.setStatut(req.statut());
        projetService.recalculerAvancement(t.getProjet());
        return TacheResponse.from(t);
    }

    public void supprimer(Long id) {
        Tache t = tache(id);
        Projet p = t.getProjet();
        tacheRepository.delete(t);
        projetService.recalculerAvancement(p);
    }

    /** L'étudiant assigné doit être membre de l'équipe du projet. */
    private Etudiant assignable(Projet p, Long idEtudiant) {
        if (idEtudiant == null) {
            return null;
        }
        Etudiant e = etudiantRepository.findById(idEtudiant)
                .orElseThrow(() -> NotFoundException.of("Étudiant", idEtudiant));
        if (!equipeService.estMembre(p.getId(), idEtudiant)) {
            throw new BusinessException("L'étudiant doit être membre de l'équipe du projet pour recevoir une tâche");
        }
        return e;
    }

    private void notifierAssigne(Tache t) {
        if (t.getEtudiant() != null) {
            notificationService.notifier(t.getEtudiant().getUtilisateur(),
                    "Nouvelle tâche assignée : « " + t.getTitre() + " » (projet " + t.getProjet().getTitre() + ")");
        }
    }
}
