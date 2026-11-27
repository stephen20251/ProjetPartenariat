package com.emit.partenariat.service;

import com.emit.partenariat.dto.EvaluationDtos.*;
import com.emit.partenariat.entity.Evaluation;
import com.emit.partenariat.entity.Partenaire;
import com.emit.partenariat.entity.Projet;
import com.emit.partenariat.enums.StatutProjet;
import com.emit.partenariat.exception.BusinessException;
import com.emit.partenariat.exception.ForbiddenException;
import com.emit.partenariat.exception.NotFoundException;
import com.emit.partenariat.repository.EvaluationRepository;
import com.emit.partenariat.security.CurrentUser;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
@RequiredArgsConstructor
public class EvaluationService {

    private final EvaluationRepository evaluationRepository;
    private final ProjetService projetService;
    private final PartenaireService partenaireService;
    private final NotificationService notificationService;
    private final CurrentUser currentUser;

    /** RG6 : le partenaire ne peut évaluer qu'après la clôture effective du projet. */
    public EvaluationResponse creer(EvaluationRequest req) {
        Partenaire partenaire = currentUser.partenaire();
        Projet p = projetService.projet(req.idProjet());
        if (!p.getPartenaire().getId().equals(partenaire.getId())) {
            throw new ForbiddenException("Vous ne pouvez évaluer que vos propres projets");
        }
        if (p.getStatut() != StatutProjet.TERMINE) {
            throw new BusinessException("RG6 : le projet doit être clôturé avant de pouvoir être évalué");
        }
        if (evaluationRepository.existsByProjetId(p.getId())) {
            throw new BusinessException("Ce projet a déjà été évalué");
        }
        Evaluation e = evaluationRepository.save(Evaluation.builder().projet(p).partenaire(partenaire)
                .note(req.note()).commentaire(req.commentaire()).build());
        notificationService.notifierAdmins(partenaire.getNomEntreprise() + " a évalué le projet « "
                + p.getTitre() + " » : " + req.note() + "/5");
        return EvaluationResponse.from(e);
    }

    @Transactional(readOnly = true)
    public List<EvaluationResponse> lister() {
        return evaluationRepository.findAll().stream().map(EvaluationResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public EvaluationResponse parProjet(Long idProjet) {
        projetService.projetAccessible(idProjet);
        return evaluationRepository.findByProjetId(idProjet).map(EvaluationResponse::from)
                .orElseThrow(() -> new NotFoundException("Aucune évaluation pour le projet " + idProjet));
    }

    @Transactional(readOnly = true)
    public List<EvaluationResponse> parPartenaire(Long idPartenaire) {
        partenaireService.partenaireAccessible(idPartenaire);
        return evaluationRepository.findByPartenaireId(idPartenaire).stream().map(EvaluationResponse::from).toList();
    }

    public void supprimer(Long id) {
        evaluationRepository.delete(evaluationRepository.findById(id)
                .orElseThrow(() -> NotFoundException.of("Évaluation", id)));
    }
}
