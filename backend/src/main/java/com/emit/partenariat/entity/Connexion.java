package com.emit.partenariat.entity;

import com.emit.partenariat.enums.StatutConnexion;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/** Réseau social interne : relation entre deux étudiants. */
@Entity
@Table(name = "connexion",
        uniqueConstraints = @UniqueConstraint(columnNames = {"id_demandeur", "id_destinataire"}))
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Connexion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_connexion")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_demandeur", nullable = false)
    private Etudiant demandeur;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_destinataire", nullable = false)
    private Etudiant destinataire;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private StatutConnexion statut = StatutConnexion.EN_ATTENTE;

    @Builder.Default
    @Column(name = "date_demande", nullable = false)
    private LocalDateTime dateDemande = LocalDateTime.now();
}
