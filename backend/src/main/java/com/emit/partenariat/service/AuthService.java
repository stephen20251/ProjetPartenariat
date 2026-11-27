package com.emit.partenariat.service;

import com.emit.partenariat.dto.AuthDtos.*;
import com.emit.partenariat.entity.*;
import com.emit.partenariat.enums.Role;
import com.emit.partenariat.exception.BusinessException;
import com.emit.partenariat.repository.*;
import com.emit.partenariat.security.CurrentUser;
import com.emit.partenariat.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
@RequiredArgsConstructor
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;
    private final UtilisateurRepository utilisateurRepository;
    private final PartenaireRepository partenaireRepository;
    private final EtudiantRepository etudiantRepository;
    private final MatriculeAutoriseRepository matriculeRepository;
    private final NotificationService notificationService;
    private final CurrentUser currentUser;

    /** Connexion Admin / Partenaire. */
    public AuthResponse login(LoginRequest req) {
        Utilisateur u = authentifier(req.email().trim().toLowerCase(), req.motDePasse());
        if (u.getRole() == Role.ETUDIANT) {
            throw new BadCredentialsException("Les étudiants se connectent avec leur numéro matricule");
        }
        return reponse(u);
    }

    /** RG1 : connexion étudiant uniquement via un matricule validé par l'établissement. */
    public AuthResponse loginEtudiant(EtudiantLoginRequest req) {
        String matricule = req.numeroMatricule().trim().toUpperCase();
        if (!matriculeRepository.existsByNumeroMatricule(matricule)) {
            throw new BadCredentialsException("Matricule non validé");
        }
        Utilisateur u = authentifier(matricule, req.motDePasse());
        if (u.getRole() != Role.ETUDIANT) {
            throw new BadCredentialsException("Compte non étudiant");
        }
        return reponse(u);
    }

    public AuthResponse inscriptionEtudiant(EtudiantInscriptionRequest req) {
        String matricule = req.numeroMatricule().trim().toUpperCase();
        MatriculeAutorise autorise = matriculeRepository.findByNumeroMatricule(matricule)
                .orElseThrow(() -> new BusinessException(
                        "RG1 : le matricule " + matricule + " n'est pas validé par l'établissement"));
        if (autorise.isUtilise() || etudiantRepository.existsByNumeroMatricule(matricule)) {
            throw new BusinessException("Un compte existe déjà pour ce matricule");
        }
        Utilisateur u = utilisateurRepository.save(Utilisateur.builder()
                .login(matricule)
                .motDePasse(passwordEncoder.encode(req.motDePasse()))
                .role(Role.ETUDIANT)
                .nomAffiche(req.prenom() + " " + req.nom())
                .build());
        etudiantRepository.save(Etudiant.builder()
                .numeroMatricule(matricule).nom(req.nom()).prenom(req.prenom())
                .email(req.email().trim().toLowerCase()).filiere(req.filiere()).niveau(req.niveau())
                .utilisateur(u).build());
        autorise.setUtilise(true);
        return reponse(u);
    }

    public AuthResponse inscriptionPartenaire(PartenaireInscriptionRequest req) {
        String email = req.contactEmail().trim().toLowerCase();
        if (utilisateurRepository.existsByLogin(email)) {
            throw new BusinessException("Un compte existe déjà avec cet email");
        }
        Utilisateur u = utilisateurRepository.save(Utilisateur.builder()
                .login(email)
                .motDePasse(passwordEncoder.encode(req.motDePasse()))
                .role(Role.PARTENAIRE)
                .nomAffiche(req.nomEntreprise())
                .build());
        partenaireRepository.save(Partenaire.builder()
                .nomEntreprise(req.nomEntreprise()).secteur(req.secteur()).contactEmail(email)
                .telephone(req.telephone()).adresse(req.adresse()).description(req.description())
                .utilisateur(u).build());
        notificationService.notifierAdmins("Nouveau partenaire inscrit : " + req.nomEntreprise());
        return reponse(u);
    }

    @Transactional(readOnly = true)
    public UtilisateurResponse moi() {
        return utilisateurResponse(currentUser.utilisateur());
    }

    public void changerMotDePasse(ChangerMotDePasseRequest req) {
        Utilisateur u = currentUser.utilisateur();
        if (!passwordEncoder.matches(req.ancien(), u.getMotDePasse())) {
            throw new BusinessException("Ancien mot de passe incorrect");
        }
        u.setMotDePasse(passwordEncoder.encode(req.nouveau()));
    }

    private Utilisateur authentifier(String login, String motDePasse) {
        authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(login, motDePasse));
        return utilisateurRepository.findByLogin(login).orElseThrow(() -> new BadCredentialsException(login));
    }

    private AuthResponse reponse(Utilisateur u) {
        return new AuthResponse(jwtService.generer(u), "Bearer", jwtService.getExpirationSeconds(),
                utilisateurResponse(u));
    }

    private UtilisateurResponse utilisateurResponse(Utilisateur u) {
        Long idPartenaire = u.getRole() == Role.PARTENAIRE
                ? partenaireRepository.findByUtilisateurId(u.getId()).map(Partenaire::getId).orElse(null) : null;
        Long idEtudiant = u.getRole() == Role.ETUDIANT
                ? etudiantRepository.findByUtilisateurId(u.getId()).map(Etudiant::getId).orElse(null) : null;
        String email = switch (u.getRole()) {
            case ADMIN -> u.getLogin();
            case PARTENAIRE -> partenaireRepository.findByUtilisateurId(u.getId())
                    .map(Partenaire::getContactEmail).orElse(u.getLogin());
            case ETUDIANT -> etudiantRepository.findByUtilisateurId(u.getId())
                    .map(Etudiant::getEmail).orElse(u.getLogin());
        };
        return new UtilisateurResponse(u.getId(), u.getLogin(), email, u.getRole(), u.getNomAffiche(),
                idPartenaire, idEtudiant);
    }
}
