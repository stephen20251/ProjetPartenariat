package com.emit.partenariat.service;

import com.emit.partenariat.dto.AdminUtilisateurDtos.CreationUtilisateurRequest;
import com.emit.partenariat.dto.AdminUtilisateurDtos.UtilisateurAdminResponse;
import com.emit.partenariat.entity.Etudiant;
import com.emit.partenariat.entity.Partenaire;
import com.emit.partenariat.entity.Utilisateur;
import com.emit.partenariat.enums.Role;
import com.emit.partenariat.exception.BusinessException;
import com.emit.partenariat.exception.NotFoundException;
import com.emit.partenariat.repository.EtudiantRepository;
import com.emit.partenariat.repository.MatriculeAutoriseRepository;
import com.emit.partenariat.repository.PartenaireRepository;
import com.emit.partenariat.repository.UtilisateurRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Service
@Transactional
@RequiredArgsConstructor
public class AdminUtilisateurService {

    private final UtilisateurRepository utilisateurRepository;
    private final PartenaireRepository partenaireRepository;
    private final EtudiantRepository etudiantRepository;
    private final MatriculeAutoriseRepository matriculeRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional(readOnly = true)
    public List<UtilisateurAdminResponse> lister() {
        return utilisateurRepository.findAll(Sort.by(Sort.Direction.ASC, "id")).stream()
                .map(this::reponse)
                .toList();
    }

    public UtilisateurAdminResponse creer(CreationUtilisateurRequest req) {
        Role role = req.role();
        String email = req.email().trim().toLowerCase(Locale.ROOT);
        String login = role == Role.ETUDIANT
                ? exiger(req.numeroMatricule(), "Le numéro matricule est obligatoire pour un étudiant.")
                        .toUpperCase(Locale.ROOT)
                : email;

        if (utilisateurRepository.existsByLogin(login)) {
            throw new BusinessException("Un compte existe déjà avec cet identifiant");
        }

        String nomAffiche;
        Partenaire partenaire = null;
        Etudiant etudiant = null;
        switch (role) {
            case ADMIN -> nomAffiche = nomComplet(req);
            case PARTENAIRE -> {
                String nomEntreprise = exiger(req.nomEntreprise(), "Le nom de l’entreprise est obligatoire.");
                nomAffiche = nomEntreprise;
                partenaire = Partenaire.builder()
                        .nomEntreprise(nomEntreprise)
                        .secteur(req.secteur())
                        .contactEmail(email)
                        .telephone(req.telephone())
                        .adresse(req.adresse())
                        .description(req.description())
                        .build();
            }
            case ETUDIANT -> {
                String matricule = login;
                var autorisation = matriculeRepository.findByNumeroMatricule(matricule)
                        .orElseThrow(() -> new BusinessException(
                                "Le matricule " + matricule + " n’est pas autorisé par l’établissement."));
                if (autorisation.isUtilise() || etudiantRepository.existsByNumeroMatricule(matricule)) {
                    throw new BusinessException("Un compte existe déjà pour ce matricule.");
                }
                String nom = exiger(req.nom(), "Le nom est obligatoire pour un étudiant.");
                String prenom = exiger(req.prenom(), "Le prénom est obligatoire pour un étudiant.");
                nomAffiche = prenom + " " + nom;
                etudiant = Etudiant.builder()
                        .numeroMatricule(matricule)
                        .nom(nom)
                        .prenom(prenom)
                        .email(email)
                        .filiere(req.filiere())
                        .niveau(req.niveau())
                        .build();
                autorisation.setUtilise(true);
            }
            default -> throw new BusinessException("Rôle de compte non pris en charge.");
        }

        Utilisateur utilisateur = utilisateurRepository.save(Utilisateur.builder()
                .login(login)
                .motDePasse(passwordEncoder.encode(req.motDePasse()))
                .role(role)
                .nomAffiche(nomAffiche)
                .build());

        if (partenaire != null) {
            partenaire.setUtilisateur(utilisateur);
            partenaireRepository.save(partenaire);
        }
        if (etudiant != null) {
            etudiant.setUtilisateur(utilisateur);
            etudiantRepository.save(etudiant);
        }
        return reponse(utilisateur);
    }

    public UtilisateurAdminResponse changerEtat(Long id, boolean actif) {
        Utilisateur utilisateur = utilisateurRepository.findById(id)
                .orElseThrow(() -> NotFoundException.of("Utilisateur", id));
        if (utilisateur.getRole() == Role.ADMIN && utilisateur.isActif() && !actif) {
            long adminsActifs = utilisateurRepository.findByRole(Role.ADMIN).stream()
                    .filter(Utilisateur::isActif)
                    .count();
            if (adminsActifs <= 1) {
                throw new BusinessException("Le dernier compte administrateur actif ne peut pas être désactivé.");
            }
        }
        utilisateur.setActif(actif);
        return reponse(utilisateur);
    }

    private UtilisateurAdminResponse reponse(Utilisateur utilisateur) {
        Partenaire partenaire = partenaireRepository.findByUtilisateurId(utilisateur.getId()).orElse(null);
        Etudiant etudiant = etudiantRepository.findByUtilisateurId(utilisateur.getId()).orElse(null);
        return UtilisateurAdminResponse.from(utilisateur, partenaire, etudiant);
    }

    private static String nomComplet(CreationUtilisateurRequest req) {
        return exiger(req.prenom(), "Le prénom est obligatoire pour un administrateur.")
                + " "
                + exiger(req.nom(), "Le nom est obligatoire pour un administrateur.");
    }

    private static String exiger(String valeur, String message) {
        if (valeur == null || valeur.isBlank()) {
            throw new IllegalArgumentException(message);
        }
        return valeur.trim();
    }
}
