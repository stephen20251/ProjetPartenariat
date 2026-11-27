package com.emit.partenariat.config;

import com.emit.partenariat.entity.Competence;
import com.emit.partenariat.entity.Utilisateur;
import com.emit.partenariat.enums.Role;
import com.emit.partenariat.repository.CompetenceRepository;
import com.emit.partenariat.repository.UtilisateurRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** Crée le compte administrateur initial et le référentiel de compétences de base. */
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private static final List<String> COMPETENCES = List.of(
            "Java", "Spring Boot", "Python", "Django", "JavaScript", "TypeScript", "React", "Angular", "Vue.js",
            "Node.js", "PHP", "Laravel", "C#", ".NET", "C++", "Kotlin", "Flutter", "Android", "HTML", "CSS",
            "SQL", "PostgreSQL", "MySQL", "MongoDB", "Docker", "Kubernetes", "Linux", "Git", "DevOps",
            "Machine Learning", "Data Science", "Power BI", "Excel", "UML", "Scrum", "Réseaux", "Cybersécurité",
            "Marketing digital", "Communication", "Gestion de projet", "Comptabilité", "Finance", "UI/UX", "Figma");

    private final UtilisateurRepository utilisateurRepository;
    private final CompetenceRepository competenceRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.email}")
    private String adminEmail;

    @Value("${app.admin.password}")
    private String adminPassword;

    @Override
    @Transactional
    public void run(String... args) {
        String login = adminEmail.trim().toLowerCase();
        if (!utilisateurRepository.existsByLogin(login)) {
            utilisateurRepository.save(Utilisateur.builder().login(login)
                    .motDePasse(passwordEncoder.encode(adminPassword)).role(Role.ADMIN)
                    .nomAffiche("Administrateur EMIT").build());
            log.info("Compte administrateur initial créé : {}", login);
        }
        if (competenceRepository.count() == 0) {
            COMPETENCES.forEach(n -> competenceRepository.save(Competence.builder().nom(n).build()));
            log.info("{} compétences initialisées", COMPETENCES.size());
        }
    }
}
