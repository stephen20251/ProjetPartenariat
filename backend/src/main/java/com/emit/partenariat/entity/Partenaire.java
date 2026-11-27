package com.emit.partenariat.entity;

import com.emit.partenariat.enums.StatutPartenaire;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "partenaire")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Partenaire {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_partenaire")
    private Long id;

    @Column(name = "nom_entreprise", nullable = false, length = 150)
    private String nomEntreprise;

    @Column(length = 100)
    private String secteur;

    @Column(name = "contact_email", nullable = false, length = 150)
    private String contactEmail;

    @Column(length = 30)
    private String telephone;

    @Column(length = 255)
    private String adresse;

    @Column(columnDefinition = "TEXT")
    private String description;

    /** RG2 : calculé automatiquement (Actif si au moins un projet terminé). */
    @Builder.Default
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private StatutPartenaire statut = StatutPartenaire.INACTIF;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_utilisateur", unique = true)
    private Utilisateur utilisateur;
}
