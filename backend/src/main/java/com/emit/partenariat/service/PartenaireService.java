package com.emit.partenariat.service;

import com.emit.partenariat.dto.PartenaireDtos.PartenaireRequest;
import com.emit.partenariat.dto.PartenaireDtos.PartenaireResponse;
import com.emit.partenariat.entity.Partenaire;
import com.emit.partenariat.entity.Utilisateur;
import com.emit.partenariat.enums.Role;
import com.emit.partenariat.enums.StatutPartenaire;
import com.emit.partenariat.enums.StatutProjet;
import com.emit.partenariat.exception.BusinessException;
import com.emit.partenariat.exception.ForbiddenException;
import com.emit.partenariat.exception.NotFoundException;
import com.emit.partenariat.repository.*;
import com.emit.partenariat.security.CurrentUser;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
@RequiredArgsConstructor
public class PartenaireService {

    private final PartenaireRepository partenaireRepository;
    private final ProjetRepository projetRepository;
    private final ContratRepository contratRepository;
    private final OffreRepository offreRepository;
    private final EvaluationRepository evaluationRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final MessageRepository messageRepository;
    private final NotificationRepository notificationRepository;
    private final PasswordEncoder passwordEncoder;
    private final CurrentUser currentUser;

    /** RG2 : Actif si au moins un projet a déjà été réalisé (terminé) avec le partenaire. */
    public static StatutPartenaire calculerStatut(boolean aDejaUnProjetTermine) {
        return aDejaUnProjetTermine ? StatutPartenaire.ACTIF : StatutPartenaire.INACTIF;
    }

    public StatutPartenaire recalculerStatut(Partenaire p) {
        p.setStatut(calculerStatut(projetRepository.existsByPartenaireIdAndStatut(p.getId(), StatutProjet.TERMINE)));
        return p.getStatut();
    }

    public void recalculerTousLesStatuts() {
        partenaireRepository.findAll().forEach(this::recalculerStatut);
    }

    public Partenaire partenaire(Long id) {
        return partenaireRepository.findById(id).orElseThrow(() -> NotFoundException.of("Partenaire", id));
    }

    /** Admin : tous ; Partenaire : uniquement lui-même. */
    public Partenaire partenaireAccessible(Long id) {
        Partenaire p = partenaire(id);
        if (!currentUser.isAdmin() && !(currentUser.role() == Role.PARTENAIRE
                && currentUser.partenaire().getId().equals(id))) {
            throw new ForbiddenException("Accès refusé à ce partenaire");
        }
        return p;
    }

    public PartenaireResponse toResponse(Partenaire p) {
        Double moyenne = evaluationRepository.findByPartenaireId(p.getId()).stream()
                .mapToInt(e -> e.getNote()).average().stream().boxed().findFirst().orElse(null);
        return PartenaireResponse.from(p, projetRepository.countByPartenaireId(p.getId()), moyenne);
    }

    public List<PartenaireResponse> lister(StatutPartenaire statut) {
        return partenaireRepository.findAll(Sort.by("nomEntreprise")).stream()
                .peek(this::recalculerStatut)
                .filter(p -> statut == null || p.getStatut() == statut)
                .map(this::toResponse).toList();
    }

    public PartenaireResponse get(Long id) {
        Partenaire p = partenaireAccessible(id);
        recalculerStatut(p);
        return toResponse(p);
    }

    public PartenaireResponse moi() {
        return get(currentUser.partenaire().getId());
    }

    /** Création par l'admin ; si un mot de passe est fourni, un compte de connexion est créé. */
    public PartenaireResponse creer(PartenaireRequest req) {
        String email = req.contactEmail().trim().toLowerCase();
        Partenaire p = Partenaire.builder().contactEmail(email).build();
        appliquer(p, req);
        if (req.motDePasse() != null && !req.motDePasse().isBlank()) {
            if (utilisateurRepository.existsByLogin(email)) {
                throw new BusinessException("Un compte existe déjà avec cet email");
            }
            p.setUtilisateur(utilisateurRepository.save(Utilisateur.builder().login(email)
                    .motDePasse(passwordEncoder.encode(req.motDePasse())).role(Role.PARTENAIRE)
                    .nomAffiche(req.nomEntreprise()).build()));
        }
        return toResponse(partenaireRepository.save(p));
    }

    public PartenaireResponse modifier(Long id, PartenaireRequest req) {
        Partenaire p = partenaireAccessible(id);
        String email = req.contactEmail().trim().toLowerCase();
        if (p.getUtilisateur() != null
                && !p.getUtilisateur().getLogin().equalsIgnoreCase(email)
                && utilisateurRepository.existsByLogin(email)) {
            throw new BusinessException("Un compte existe déjà avec cet email");
        }
        appliquer(p, req);
        if (p.getUtilisateur() != null) {
            p.getUtilisateur().setNomAffiche(p.getNomEntreprise());
            p.getUtilisateur().setLogin(p.getContactEmail());
        }
        return toResponse(p);
    }

    public void supprimer(Long id) {
        Partenaire p = partenaireAccessible(id);
        if (projetRepository.countByPartenaireId(id) > 0 || !contratRepository.findByPartenaireId(id).isEmpty()) {
            throw new BusinessException(
                    "Suppression impossible : ce partenaire possède des projets ou des contrats (historique conservé)");
        }
        offreRepository.deleteAll(offreRepository.findByPartenaireId(id));
        Utilisateur u = p.getUtilisateur();
        partenaireRepository.delete(p);
        if (u != null) {
            messageRepository.deleteByExpediteurIdOrDestinataireId(u.getId(), u.getId());
            notificationRepository.deleteByDestinataireId(u.getId());
            utilisateurRepository.delete(u);
        }
    }

    private void appliquer(Partenaire p, PartenaireRequest req) {
        p.setNomEntreprise(req.nomEntreprise());
        p.setSecteur(req.secteur());
        p.setContactEmail(req.contactEmail().trim().toLowerCase());
        p.setTelephone(req.telephone());
        p.setAdresse(req.adresse());
        p.setDescription(req.description());
    }
}
