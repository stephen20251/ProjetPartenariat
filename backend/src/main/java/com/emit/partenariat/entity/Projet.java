package com.emit.partenariat.entity;

import com.emit.partenariat.enums.StatutProjet;
import com.emit.partenariat.enums.TypeProjet;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "projet")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Projet {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_projet")
    private Long id;

    @Column(nullable = false, length = 200)
    private String titre;

    @Column(columnDefinition = "TEXT")
    private String description;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_partenaire", nullable = false)
    private Partenaire partenaire;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_responsable")
    private Responsable responsable;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private StatutProjet statut = StatutProjet.EN_ATTENTE;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    @Column(name = "type_projet", length = 20)
    private TypeProjet type = TypeProjet.PROJET;

    /** Pourcentage 0..100, recalculé à partir des tâches. */
    @Builder.Default
    @Column(name = "taux_avancement", nullable = false)
    private int tauxAvancement = 0;

    @Column(name = "date_debut")
    private LocalDate dateDebut;

    @Column(name = "date_fin")
    private LocalDate dateFin;

    @Column(name = "date_cloture")
    private LocalDateTime dateCloture;

    @Builder.Default
    @ManyToMany
    @JoinTable(name = "projet_competence",
            joinColumns = @JoinColumn(name = "id_projet"),
            inverseJoinColumns = @JoinColumn(name = "id_competence"))
    private Set<Competence> competencesRequises = new HashSet<>();
}
