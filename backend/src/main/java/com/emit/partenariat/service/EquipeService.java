package com.emit.partenariat.service;

import com.emit.partenariat.dto.EquipeDtos.*;
import com.emit.partenariat.dto.EtudiantDtos.MatchResponse;
import com.emit.partenariat.entity.*;
import com.emit.partenariat.enums.Role;
import com.emit.partenariat.enums.StatutProjet;
import com.emit.partenariat.exception.BusinessException;
import com.emit.partenariat.exception.ForbiddenException;
import com.emit.partenariat.exception.NotFoundException;
import com.emit.partenariat.repository.*;
import com.emit.partenariat.security.CurrentUser;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@Transactional
@RequiredArgsConstructor
public class EquipeService {

    private final EquipeRepository equipeRepository;
    private final MembreEquipeRepository membreRepository;
    private final EtudiantRepository etudiantRepository;
    private final TacheRepository tacheRepository;
    private final ProjetService projetService;
    private final NotificationService notificationService;
    private final CurrentUser currentUser;

    public Equipe equipe(Long id) {
        return equipeRepository.findById(id).orElseThrow(() -> NotFoundException.of("Équipe", id));
    }

    private Equipe equipeAccessible(Long id) {
        Equipe e = equipe(id);
        projetService.projetAccessible(e.getProjet().getId());
        return e;
    }

    @Transactional(readOnly = true)
    public List<EquipeResponse> lister() {
        List<Equipe> equipes = switch (currentUser.role()) {
            case ADMIN -> equipeRepository.findAll();
            case PARTENAIRE -> equipeRepository.findByProjetPartenaireId(currentUser.partenaire().getId());
            case ETUDIANT -> membreRepository.findByEtudiantId(currentUser.etudiant().getId()).stream()
                    .map(MembreEquipe::getEquipe).toList();
        };
        return equipes.stream().map(EquipeResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public EquipeResponse get(Long id) {
        return EquipeResponse.from(equipeAccessible(id));
    }

    @Transactional(readOnly = true)
    public EquipeResponse parProjet(Long idProjet) {
        projetService.projetAccessible(idProjet);
        return equipeRepository.findByProjetId(idProjet).map(EquipeResponse::from)
                .orElseThrow(() -> new NotFoundException("Aucune équipe pour le projet " + idProjet));
    }

    /** RG7 : une équipe ne peut être créée que si aucune n'existe déjà pour le projet. */
    public EquipeResponse creer(EquipeRequest req) {
        Projet p = projetService.projet(req.idProjet());
        projetService.verifierGestionnaire(p);
        if (p.getStatut() == StatutProjet.REJETE || p.getStatut() == StatutProjet.TERMINE) {
            throw new BusinessException("Impossible de créer une équipe pour un projet " + p.getStatut());
        }
        if (equipeRepository.existsByProjetId(p.getId())) {
            throw new BusinessException("RG7 : une équipe existe déjà pour le projet « " + p.getTitre() + " »");
        }
        return EquipeResponse.from(equipeRepository.save(
                Equipe.builder().projet(p).nomEquipe(req.nomEquipe()).build()));
    }

    public EquipeResponse renommer(Long id, EquipeUpdateRequest req) {
        Equipe e = equipe(id);
        projetService.verifierGestionnaire(e.getProjet());
        e.setNomEquipe(req.nomEquipe());
        return EquipeResponse.from(e);
    }

    public void supprimer(Long id) {
        Equipe e = equipe(id);
        projetService.verifierGestionnaire(e.getProjet());
        equipeRepository.delete(e);
    }

    /** RG8 : l'assignation tient compte des compétences déclarées de l'étudiant. */
    public EquipeResponse ajouterMembre(Long idEquipe, MembreRequest req) {
        Equipe e = equipe(idEquipe);
        projetService.verifierGestionnaire(e.getProjet());
        Etudiant etu = etudiantRepository.findById(req.idEtudiant())
                .orElseThrow(() -> NotFoundException.of("Étudiant", req.idEtudiant()));
        if (e.getMembres().stream().anyMatch(m -> m.getEtudiant().getId().equals(etu.getId()))) {
            throw new BusinessException("Cet étudiant est déjà membre de l'équipe");
        }
        Set<Competence> requises = e.getProjet().getCompetencesRequises();
        if (!requises.isEmpty() && MatchingService.communes(etu.getCompetences(), requises).isEmpty()) {
            if (!(req.forcer() && currentUser.isAdmin())) {
                throw new BusinessException("RG8 : l'étudiant ne possède aucune des compétences requises ("
                        + requises.stream().map(Competence::getNom).sorted().collect(Collectors.joining(", "))
                        + "). L'admin peut forcer l'ajout avec forcer=true.");
            }
        }
        e.getMembres().add(MembreEquipe.builder()
                .id(new MembreEquipeId(e.getId(), etu.getId()))
                .equipe(e).etudiant(etu).role(req.role()).build());
        notificationService.notifier(etu.getUtilisateur(), "Vous avez été ajouté(e) à l'équipe « "
                + e.getNomEquipe() + " » du projet « " + e.getProjet().getTitre() + " »");
        return EquipeResponse.from(e);
    }

    public EquipeResponse retirerMembre(Long idEquipe, Long idEtudiant) {
        Equipe e = equipe(idEquipe);
        projetService.verifierGestionnaire(e.getProjet());
        boolean retire = e.getMembres().removeIf(m -> m.getEtudiant().getId().equals(idEtudiant));
        if (!retire) {
            throw new NotFoundException("Cet étudiant n'est pas membre de l'équipe");
        }
        // Les tâches de l'étudiant sur ce projet sont désassignées
        tacheRepository.findByProjetId(e.getProjet().getId()).stream()
                .filter(t -> t.getEtudiant() != null && t.getEtudiant().getId().equals(idEtudiant))
                .forEach(t -> t.setEtudiant(null));
        return EquipeResponse.from(e);
    }

    /** Étudiants classés par adéquation de compétences avec le projet (hors membres actuels). */
    @Transactional(readOnly = true)
    public List<MatchResponse> etudiantsSuggeres(Long idProjet) {
        Projet p = projetService.projet(idProjet);
        projetService.verifierGestionnaire(p);
        Set<Long> membres = equipeRepository.findByProjetId(idProjet)
                .map(e -> e.getMembres().stream().map(m -> m.getEtudiant().getId()).collect(Collectors.toSet()))
                .orElse(Set.of());
        return MatchingService.classer(etudiantRepository.findAll().stream()
                .filter(etu -> !membres.contains(etu.getId()))
                .map(etu -> MatchingService.match(etu.getId(), etu.getPrenom() + " " + etu.getNom(), "ETUDIANT",
                        etu.getCompetences(), p.getCompetencesRequises()))
                .toList());
    }

    public boolean estMembre(Long idProjet, Long idEtudiant) {
        return membreRepository.existsByEquipeProjetIdAndEtudiantId(idProjet, idEtudiant);
    }

    public boolean estEtudiant() {
        return currentUser.role() == Role.ETUDIANT;
    }

    public void verifierAccesEtudiant(Long idProjet) {
        if (estEtudiant() && !estMembre(idProjet, currentUser.etudiant().getId())) {
            throw new ForbiddenException("Vous n'êtes pas membre de l'équipe de ce projet");
        }
    }
}
