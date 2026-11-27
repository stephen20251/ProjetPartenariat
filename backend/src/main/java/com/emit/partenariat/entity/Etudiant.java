package com.emit.partenariat.entity;

import jakarta.persistence.*;
import lombok.*;

import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "etudiant")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Etudiant {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_etudiant")
    private Long id;

    @Column(name = "numero_matricule", nullable = false, unique = true, length = 50)
    private String numeroMatricule;

    @Column(nullable = false, length = 100)
    private String nom;

    @Column(nullable = false, length = 100)
    private String prenom;

    @Column(nullable = false, length = 150)
    private String email;

    @Column(length = 100)
    private String filiere;

    @Column(length = 50)
    private String niveau;

    /** Profil réseau social interne. */
    @Column(columnDefinition = "TEXT")
    private String bio;

    @Column(name = "chemin_cv", length = 500)
    private String cheminCV;

    /** Texte extrait du CV, utilisé par le matching (RG4). */
    @Column(name = "contenu_cv", columnDefinition = "TEXT")
    private String contenuCV;

    @Builder.Default
    @ManyToMany
    @JoinTable(name = "etudiant_competence",
            joinColumns = @JoinColumn(name = "id_etudiant"),
            inverseJoinColumns = @JoinColumn(name = "id_competence"))
    private Set<Competence> competences = new HashSet<>();

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_utilisateur", unique = true)
    private Utilisateur utilisateur;
}
