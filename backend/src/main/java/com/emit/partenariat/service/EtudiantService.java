package com.emit.partenariat.service;

import com.emit.partenariat.dto.CommonDtos.CompetenceResponse;
import com.emit.partenariat.dto.EtudiantDtos.*;
import com.emit.partenariat.entity.Competence;
import com.emit.partenariat.entity.Etudiant;
import com.emit.partenariat.entity.Utilisateur;
import com.emit.partenariat.enums.Role;
import com.emit.partenariat.enums.StatutProjet;
import com.emit.partenariat.exception.BusinessException;
import com.emit.partenariat.exception.ForbiddenException;
import com.emit.partenariat.exception.NotFoundException;
import com.emit.partenariat.repository.*;
import com.emit.partenariat.security.CurrentUser;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@Service
@Transactional
@RequiredArgsConstructor
public class EtudiantService {

    private final EtudiantRepository etudiantRepository;
    private final CompetenceRepository competenceRepository;
    private final ProjetRepository projetRepository;
    private final OffreRepository offreRepository;
    private final MembreEquipeRepository membreRepository;
    private final TacheRepository tacheRepository;
    private final PublicationRepository publicationRepository;
    private final CommentaireRepository commentaireRepository;
    private final ConnexionRepository connexionRepository;
    private final MessageRepository messageRepository;
    private final NotificationRepository notificationRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final MatriculeAutoriseRepository matriculeRepository;
    private final MatchingService matchingService;
    private final ReferentielService referentielService;
    private final CurrentUser currentUser;

    @Value("${app.cv.dossier}")
    private String dossierCv;

    public Etudiant etudiant(Long id) {
        return etudiantRepository.findById(id).orElseThrow(() -> NotFoundException.of("Étudiant", id));
    }

    @Transactional(readOnly = true)
    public List<EtudiantResponse> lister(Long idCompetence) {
        return etudiantRepository.findAll(Sort.by("nom", "prenom")).stream()
                .filter(e -> idCompetence == null || e.getCompetences().stream().anyMatch(c -> c.getId().equals(idCompetence)))
                .map(EtudiantResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public EtudiantResponse get(Long id) {
        return EtudiantResponse.from(etudiant(id));
    }

    @Transactional(readOnly = true)
    public EtudiantResponse moi() {
        return EtudiantResponse.from(currentUser.etudiant());
    }

    public EtudiantResponse modifierMoi(EtudiantUpdateRequest req) {
        return modifier(currentUser.etudiant(), req);
    }

    public EtudiantResponse modifier(Long id, EtudiantUpdateRequest req) {
        return modifier(etudiant(id), req);
    }

    private EtudiantResponse modifier(Etudiant e, EtudiantUpdateRequest req) {
        e.setNom(req.nom());
        e.setPrenom(req.prenom());
        e.setEmail(req.email().trim().toLowerCase());
        e.setFiliere(req.filiere());
        e.setNiveau(req.niveau());
        e.setBio(req.bio());
        if (e.getUtilisateur() != null) {
            e.getUtilisateur().setNomAffiche(req.prenom() + " " + req.nom());
        }
        return EtudiantResponse.from(e);
    }

    /** Compétences déclarées manuellement (complète la détection automatique). */
    public EtudiantResponse majCompetences(CompetencesRequest req) {
        Etudiant e = currentUser.etudiant();
        e.setCompetences(referentielService.competences(req.competences()));
        return EtudiantResponse.from(e);
    }

    /** Dépôt du CV + RG4 : extraction du texte et détection automatique des compétences. */
    public CvUploadResponse deposerCv(MultipartFile fichier) {
        if (fichier == null || fichier.isEmpty()) {
            throw new BusinessException("Fichier CV manquant");
        }
        Etudiant e = currentUser.etudiant();
        String texte = matchingService.extraireTexte(fichier);
        String nomOrigine = fichier.getOriginalFilename() == null ? "cv" : fichier.getOriginalFilename();
        String ext = nomOrigine.toLowerCase(Locale.ROOT).endsWith(".pdf") ? ".pdf" : ".txt";
        try {
            Path dossier = Paths.get(dossierCv).toAbsolutePath().normalize();
            Files.createDirectories(dossier);
            Path cible = dossier.resolve(e.getNumeroMatricule().replaceAll("[^A-Za-z0-9_-]", "_") + ext);
            Files.copy(fichier.getInputStream(), cible, StandardCopyOption.REPLACE_EXISTING);
            if (e.getCheminCV() != null && !e.getCheminCV().equals(cible.toString())) {
                Files.deleteIfExists(Paths.get(e.getCheminCV()));
            }
            e.setCheminCV(cible.toString());
        } catch (IOException ex) {
            throw new BusinessException("Impossible d'enregistrer le CV : " + ex.getMessage());
        }
        e.setContenuCV(texte);
        Set<Competence> detectees = matchingService.detecterCompetences(texte, competenceRepository.findAll());
        e.getCompetences().addAll(detectees);
        return new CvUploadResponse(nomOrigine, CompetenceResponse.list(detectees),
                CompetenceResponse.list(e.getCompetences()));
    }

    /** Téléchargement du CV : admin ou l'étudiant lui-même (protection des données personnelles). */
    @Transactional(readOnly = true)
    public Resource cv(Long idEtudiant) {
        Etudiant e = etudiant(idEtudiant);
        if (!currentUser.isAdmin() && !(currentUser.role() == Role.ETUDIANT
                && currentUser.etudiant().getId().equals(idEtudiant))) {
            throw new ForbiddenException("Accès au CV refusé");
        }
        if (e.getCheminCV() == null || !Files.exists(Paths.get(e.getCheminCV()))) {
            throw new NotFoundException("Aucun CV déposé");
        }
        return new FileSystemResource(e.getCheminCV());
    }

    /** RG4 : projets en cours correspondant au profil de l'étudiant connecté. */
    @Transactional(readOnly = true)
    public List<MatchResponse> projetsCorrespondants() {
        Etudiant e = currentUser.etudiant();
        return MatchingService.classer(projetRepository.findByStatut(StatutProjet.EN_COURS).stream()
                .map(p -> MatchingService.match(p.getId(), p.getTitre(), "PROJET", e.getCompetences(),
                        p.getCompetencesRequises()))
                .toList());
    }

    @Transactional(readOnly = true)
    public List<MatchResponse> offresCorrespondantes() {
        Etudiant e = currentUser.etudiant();
        return MatchingService.classer(offreRepository.findAll().stream()
                .map(o -> MatchingService.match(o.getId(), o.getTitre(), o.getType().name(), e.getCompetences(),
                        o.getCompetencesRequises()))
                .toList());
    }

    /** Suppression (admin) : nettoie les données liées puis libère le matricule. */
    public void supprimer(Long id) {
        Etudiant e = etudiant(id);
        membreRepository.deleteAll(membreRepository.findByEtudiantId(id));
        tacheRepository.findByEtudiantId(id).forEach(t -> t.setEtudiant(null));
        commentaireRepository.deleteByAuteurId(id);
        publicationRepository.findByAuteurIdOrderByDatePublicationDesc(id).forEach(p -> {
            commentaireRepository.deleteByPublicationId(p.getId());
            publicationRepository.delete(p);
        });
        connexionRepository.deleteByDemandeurIdOrDestinataireId(id, id);
        Utilisateur u = e.getUtilisateur();
        if (e.getCheminCV() != null) {
            try {
                Files.deleteIfExists(Paths.get(e.getCheminCV()));
            } catch (IOException ignored) {
                // le fichier sera orphelin, sans incidence fonctionnelle
            }
        }
        matriculeRepository.findByNumeroMatricule(e.getNumeroMatricule()).ifPresent(m -> m.setUtilise(false));
        etudiantRepository.delete(e);
        if (u != null) {
            messageRepository.deleteByExpediteurIdOrDestinataireId(u.getId(), u.getId());
            notificationRepository.deleteByDestinataireId(u.getId());
            utilisateurRepository.delete(u);
        }
    }
}
