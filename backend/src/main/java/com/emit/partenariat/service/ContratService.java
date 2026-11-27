package com.emit.partenariat.service;

import com.emit.partenariat.dto.ContratDtos.*;
import com.emit.partenariat.entity.AlerteContrat;
import com.emit.partenariat.entity.Contrat;
import com.emit.partenariat.entity.Partenaire;
import com.emit.partenariat.enums.Role;
import com.emit.partenariat.enums.StatutContrat;
import com.emit.partenariat.exception.BusinessException;
import com.emit.partenariat.exception.ForbiddenException;
import com.emit.partenariat.exception.NotFoundException;
import com.emit.partenariat.repository.AlerteContratRepository;
import com.emit.partenariat.repository.ContratRepository;
import com.emit.partenariat.security.CurrentUser;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
@Transactional
@RequiredArgsConstructor
public class ContratService {

    private static final Logger log = LoggerFactory.getLogger(ContratService.class);
    private static final List<StatutContrat> EN_VIGUEUR =
            List.of(StatutContrat.ACTIF, StatutContrat.RENOUVELLEMENT_DEMANDE);

    private final ContratRepository contratRepository;
    private final AlerteContratRepository alerteRepository;
    private final PartenaireService partenaireService;
    private final NotificationService notificationService;
    private final CurrentUser currentUser;

    @Value("${app.contrats.alerte-jours}")
    private int joursAlerte;

    public Contrat contrat(Long id) {
        return contratRepository.findById(id).orElseThrow(() -> NotFoundException.of("Contrat", id));
    }

    private Contrat contratAccessible(Long id) {
        Contrat c = contrat(id);
        if (!currentUser.isAdmin() && !(currentUser.role() == Role.PARTENAIRE
                && c.getPartenaire().getId().equals(currentUser.partenaire().getId()))) {
            throw new ForbiddenException("Accès refusé à ce contrat");
        }
        return c;
    }

    @Transactional(readOnly = true)
    public List<ContratResponse> lister(Long idPartenaire, StatutContrat statut) {
        List<Contrat> contrats;
        if (currentUser.role() == Role.PARTENAIRE) {
            contrats = contratRepository.findByPartenaireId(currentUser.partenaire().getId());
        } else if (idPartenaire != null) {
            contrats = contratRepository.findByPartenaireId(idPartenaire);
        } else {
            contrats = contratRepository.findAll(Sort.by("dateFin"));
        }
        return contrats.stream().filter(c -> statut == null || c.getStatut() == statut)
                .map(ContratResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public ContratResponse get(Long id) {
        return ContratResponse.from(contratAccessible(id));
    }

    public ContratResponse creer(ContratRequest req) {
        verifierDates(req.dateDebut(), req.dateFin());
        Partenaire p = partenaireService.partenaire(req.idPartenaire());
        Contrat c = contratRepository.save(Contrat.builder().partenaire(p).objet(req.objet())
                .dateDebut(req.dateDebut()).dateFin(req.dateFin())
                .statut(req.statut() != null ? req.statut() : StatutContrat.ACTIF).build());
        if (p.getUtilisateur() != null) {
            notificationService.notifier(p.getUtilisateur(),
                    "Un nouveau contrat a été enregistré (fin le " + c.getDateFin() + ")");
        }
        return ContratResponse.from(c);
    }

    public ContratResponse modifier(Long id, ContratRequest req) {
        verifierDates(req.dateDebut(), req.dateFin());
        Contrat c = contrat(id);
        c.setPartenaire(partenaireService.partenaire(req.idPartenaire()));
        c.setObjet(req.objet());
        c.setDateDebut(req.dateDebut());
        c.setDateFin(req.dateFin());
        if (req.statut() != null) {
            c.setStatut(req.statut());
        }
        return ContratResponse.from(c);
    }

    public void supprimer(Long id) {
        Contrat c = contrat(id);
        alerteRepository.deleteByContratId(id);
        contratRepository.delete(c);
    }

    /** Le partenaire remplit le formulaire de demande de renouvellement. */
    public ContratResponse demanderRenouvellement(Long id, DemandeRenouvellementRequest req) {
        Contrat c = contratAccessible(id);
        if (c.getStatut() == StatutContrat.RESILIE) {
            throw new BusinessException("Un contrat résilié ne peut pas être renouvelé");
        }
        if (c.getStatut() == StatutContrat.RENOUVELLEMENT_DEMANDE) {
            throw new BusinessException("Une demande de renouvellement est déjà en cours pour ce contrat");
        }
        c.setStatut(StatutContrat.RENOUVELLEMENT_DEMANDE);
        c.setDateDemandeRenouvellement(LocalDate.now());
        c.setMotifRenouvellement(req == null ? null : req.motif());
        notificationService.notifierAdmins("Demande de renouvellement du contrat #" + c.getId() + " par "
                + c.getPartenaire().getNomEntreprise());
        return ContratResponse.from(c);
    }

    public ContratResponse accepterRenouvellement(Long id, RenouvellementDecisionRequest req) {
        Contrat c = contrat(id);
        if (c.getStatut() != StatutContrat.RENOUVELLEMENT_DEMANDE) {
            throw new BusinessException("Aucune demande de renouvellement en attente pour ce contrat");
        }
        if (!req.nouvelleDateFin().isAfter(c.getDateFin())) {
            throw new BusinessException("La nouvelle date de fin doit être postérieure à " + c.getDateFin());
        }
        c.setDateFin(req.nouvelleDateFin());
        c.setStatut(StatutContrat.ACTIF);
        traiterAlertesDuContrat(c.getId());
        notifierPartenaire(c, "Votre demande de renouvellement du contrat #" + c.getId()
                + " a été acceptée (nouvelle fin : " + c.getDateFin() + ")");
        return ContratResponse.from(c);
    }

    public ContratResponse refuserRenouvellement(Long id) {
        Contrat c = contrat(id);
        if (c.getStatut() != StatutContrat.RENOUVELLEMENT_DEMANDE) {
            throw new BusinessException("Aucune demande de renouvellement en attente pour ce contrat");
        }
        c.setStatut(c.getDateFin().isBefore(LocalDate.now()) ? StatutContrat.EXPIRE : StatutContrat.ACTIF);
        notifierPartenaire(c, "Votre demande de renouvellement du contrat #" + c.getId() + " a été refusée");
        return ContratResponse.from(c);
    }

    // ---------------- RG3 : alertes ----------------

    /**
     * RG3 : génère une alerte pour chaque contrat en vigueur dont la date de fin approche
     * (≤ app.contrats.alerte-jours) et passe à EXPIRE les contrats échus.
     * @return nombre d'alertes créées
     */
    public int verifierExpirations() {
        LocalDate aujourdhui = LocalDate.now();
        int creees = 0;
        for (Contrat c : contratRepository.findByStatutInAndDateFinBetween(EN_VIGUEUR, aujourdhui,
                aujourdhui.plusDays(joursAlerte))) {
            if (!alerteRepository.existsByContratIdAndTraiteeFalse(c.getId())) {
                long jours = ChronoUnit.DAYS.between(aujourdhui, c.getDateFin());
                String msg = "Le contrat #" + c.getId() + " (" + c.getPartenaire().getNomEntreprise()
                        + ") expire dans " + jours + " jour(s), le " + c.getDateFin();
                alerteRepository.save(AlerteContrat.builder().contrat(c).message(msg).build());
                notificationService.notifierAdmins(msg);
                notifierPartenaire(c, msg + ". Vous pouvez demander son renouvellement.");
                creees++;
            }
        }
        for (Contrat c : contratRepository.findByStatutInAndDateFinBefore(List.of(StatutContrat.ACTIF), aujourdhui)) {
            c.setStatut(StatutContrat.EXPIRE);
        }
        log.info("Vérification des contrats : {} alerte(s) créée(s)", creees);
        return creees;
    }

    @Transactional(readOnly = true)
    public List<AlerteResponse> alertes(Boolean traitee) {
        List<AlerteContrat> list = traitee == null ? alerteRepository.findAllByOrderByDateAlerteDesc()
                : alerteRepository.findByTraiteeOrderByDateAlerteDesc(traitee);
        return list.stream().map(AlerteResponse::from).toList();
    }

    public AlerteResponse traiterAlerte(Long id) {
        AlerteContrat a = alerteRepository.findById(id).orElseThrow(() -> NotFoundException.of("Alerte", id));
        a.setTraitee(true);
        a.setDateTraitement(LocalDateTime.now());
        return AlerteResponse.from(a);
    }

    private void traiterAlertesDuContrat(Long idContrat) {
        alerteRepository.findByContratIdAndTraiteeFalse(idContrat).forEach(a -> {
            a.setTraitee(true);
            a.setDateTraitement(LocalDateTime.now());
        });
    }

    private void notifierPartenaire(Contrat c, String msg) {
        if (c.getPartenaire().getUtilisateur() != null) {
            notificationService.notifier(c.getPartenaire().getUtilisateur(), msg);
        }
    }

    private static void verifierDates(LocalDate debut, LocalDate fin) {
        if (fin.isBefore(debut)) {
            throw new BusinessException("La date de fin doit être postérieure à la date de début");
        }
    }
}
