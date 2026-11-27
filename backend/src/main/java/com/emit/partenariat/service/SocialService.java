package com.emit.partenariat.service;

import com.emit.partenariat.dto.CommonDtos.CompetenceResponse;
import com.emit.partenariat.dto.SocialDtos.*;
import com.emit.partenariat.entity.*;
import com.emit.partenariat.enums.Role;
import com.emit.partenariat.enums.StatutConnexion;
import com.emit.partenariat.exception.BusinessException;
import com.emit.partenariat.exception.ForbiddenException;
import com.emit.partenariat.exception.NotFoundException;
import com.emit.partenariat.repository.*;
import com.emit.partenariat.security.CurrentUser;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

/** Réseau social interne entre étudiants : publications, commentaires, connexions, profils. */
@Service
@Transactional
@RequiredArgsConstructor
public class SocialService {

    private final PublicationRepository publicationRepository;
    private final CommentaireRepository commentaireRepository;
    private final ConnexionRepository connexionRepository;
    private final EtudiantRepository etudiantRepository;
    private final NotificationService notificationService;
    private final CurrentUser currentUser;

    private PublicationResponse toResponse(Publication p) {
        return PublicationResponse.from(p, commentaireRepository.countByPublicationId(p.getId()));
    }

    private Publication publication(Long id) {
        return publicationRepository.findById(id).orElseThrow(() -> NotFoundException.of("Publication", id));
    }

    private Etudiant etudiant(Long id) {
        return etudiantRepository.findById(id).orElseThrow(() -> NotFoundException.of("Étudiant", id));
    }

    // ---------- Publications ----------

    @Transactional(readOnly = true)
    public List<PublicationResponse> fil(Long idAuteur) {
        List<Publication> list = idAuteur == null ? publicationRepository.findAllByOrderByDatePublicationDesc()
                : publicationRepository.findByAuteurIdOrderByDatePublicationDesc(idAuteur);
        return list.stream().map(this::toResponse).toList();
    }

    public PublicationResponse publier(PublicationRequest req) {
        return toResponse(publicationRepository.save(
                Publication.builder().auteur(currentUser.etudiant()).contenu(req.contenu()).build()));
    }

    public PublicationResponse modifierPublication(Long id, PublicationRequest req) {
        Publication p = publication(id);
        verifierAuteur(p.getAuteur());
        p.setContenu(req.contenu());
        return toResponse(p);
    }

    public void supprimerPublication(Long id) {
        Publication p = publication(id);
        if (!currentUser.isAdmin()) {
            verifierAuteur(p.getAuteur());
        }
        commentaireRepository.deleteByPublicationId(id);
        publicationRepository.delete(p);
    }

    // ---------- Commentaires ----------

    @Transactional(readOnly = true)
    public List<CommentaireResponse> commentaires(Long idPublication) {
        publication(idPublication);
        return commentaireRepository.findByPublicationIdOrderByDateCommentaireAsc(idPublication).stream()
                .map(CommentaireResponse::from).toList();
    }

    public CommentaireResponse commenter(Long idPublication, CommentaireRequest req) {
        Publication p = publication(idPublication);
        Etudiant moi = currentUser.etudiant();
        Commentaire c = commentaireRepository.save(
                Commentaire.builder().publication(p).auteur(moi).contenu(req.contenu()).build());
        if (!p.getAuteur().getId().equals(moi.getId())) {
            notificationService.notifier(p.getAuteur().getUtilisateur(),
                    moi.getPrenom() + " " + moi.getNom() + " a commenté votre publication");
        }
        return CommentaireResponse.from(c);
    }

    public void supprimerCommentaire(Long id) {
        Commentaire c = commentaireRepository.findById(id).orElseThrow(() -> NotFoundException.of("Commentaire", id));
        if (!currentUser.isAdmin()) {
            verifierAuteur(c.getAuteur());
        }
        commentaireRepository.delete(c);
    }

    // ---------- Connexions ----------

    public ConnexionResponse demanderConnexion(ConnexionRequest req) {
        Etudiant moi = currentUser.etudiant();
        Etudiant autre = etudiant(req.idEtudiant());
        if (moi.getId().equals(autre.getId())) {
            throw new BusinessException("Impossible de se connecter à soi-même");
        }
        connexionRepository.findBetween(moi.getId(), autre.getId()).ifPresent(c -> {
            throw new BusinessException("Une connexion existe déjà (statut : " + c.getStatut() + ")");
        });
        Connexion c = connexionRepository.save(Connexion.builder().demandeur(moi).destinataire(autre).build());
        notificationService.notifier(autre.getUtilisateur(),
                moi.getPrenom() + " " + moi.getNom() + " souhaite se connecter avec vous");
        return ConnexionResponse.from(c);
    }

    public ConnexionResponse repondre(Long idConnexion, boolean accepter) {
        Connexion c = connexionRepository.findById(idConnexion)
                .orElseThrow(() -> NotFoundException.of("Connexion", idConnexion));
        if (!c.getDestinataire().getId().equals(currentUser.etudiant().getId())) {
            throw new ForbiddenException("Seul le destinataire peut répondre à cette demande");
        }
        if (c.getStatut() != StatutConnexion.EN_ATTENTE) {
            throw new BusinessException("Cette demande a déjà été traitée");
        }
        c.setStatut(accepter ? StatutConnexion.ACCEPTEE : StatutConnexion.REFUSEE);
        if (accepter) {
            notificationService.notifier(c.getDemandeur().getUtilisateur(),
                    c.getDestinataire().getPrenom() + " " + c.getDestinataire().getNom()
                            + " a accepté votre demande de connexion");
        }
        return ConnexionResponse.from(c);
    }

    public void supprimerConnexion(Long idConnexion) {
        Connexion c = connexionRepository.findById(idConnexion)
                .orElseThrow(() -> NotFoundException.of("Connexion", idConnexion));
        Long moi = currentUser.etudiant().getId();
        if (!c.getDemandeur().getId().equals(moi) && !c.getDestinataire().getId().equals(moi)) {
            throw new ForbiddenException("Cette connexion ne vous concerne pas");
        }
        connexionRepository.delete(c);
    }

    @Transactional(readOnly = true)
    public List<ConnexionResponse> mesConnexions() {
        return connexionRepository.findByEtudiantAndStatut(currentUser.etudiant().getId(), StatutConnexion.ACCEPTEE)
                .stream().map(ConnexionResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<ConnexionResponse> demandesRecues() {
        return connexionRepository.findByDestinataireIdAndStatut(currentUser.etudiant().getId(),
                StatutConnexion.EN_ATTENTE).stream().map(ConnexionResponse::from).toList();
    }

    // ---------- Profils ----------

    @Transactional(readOnly = true)
    public ProfilResponse profil(Long idEtudiant) {
        Etudiant e = etudiant(idEtudiant);
        StatutConnexion statut = null;
        if (currentUser.role() == Role.ETUDIANT) {
            Long moi = currentUser.etudiant().getId();
            if (!moi.equals(idEtudiant)) {
                statut = connexionRepository.findBetween(moi, idEtudiant).map(Connexion::getStatut).orElse(null);
            }
        }
        long nb = connexionRepository.findByEtudiantAndStatut(idEtudiant, StatutConnexion.ACCEPTEE).size();
        return new ProfilResponse(e.getId(), e.getNom(), e.getPrenom(), e.getFiliere(), e.getNiveau(), e.getBio(),
                CompetenceResponse.list(e.getCompetences()), nb, statut);
    }

    @Transactional(readOnly = true)
    public List<AuteurResponse> rechercher(String q) {
        String terme = q == null ? "" : q.trim().toLowerCase(Locale.ROOT);
        return etudiantRepository.findAll().stream()
                .filter(e -> terme.isEmpty() || (e.getNom() + " " + e.getPrenom() + " " + e.getFiliere())
                        .toLowerCase(Locale.ROOT).contains(terme))
                .map(AuteurResponse::from).toList();
    }

    private void verifierAuteur(Etudiant auteur) {
        if (currentUser.role() != Role.ETUDIANT || !auteur.getId().equals(currentUser.etudiant().getId())) {
            throw new ForbiddenException("Action réservée à l'auteur");
        }
    }
}
