package com.emit.partenariat.entity;

import com.emit.partenariat.enums.StatutContrat;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "contrat")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Contrat {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_contrat")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_partenaire", nullable = false)
    private Partenaire partenaire;

    @Column(length = 200)
    private String objet;

    @Column(name = "date_debut", nullable = false)
    private LocalDate dateDebut;

    @Column(name = "date_fin", nullable = false)
    private LocalDate dateFin;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private StatutContrat statut = StatutContrat.ACTIF;

    @Column(name = "date_demande_renouvellement")
    private LocalDate dateDemandeRenouvellement;

    /** Motif saisi par le partenaire dans le formulaire de demande de renouvellement. */
    @Column(name = "motif_renouvellement", columnDefinition = "TEXT")
    private String motifRenouvellement;
}
