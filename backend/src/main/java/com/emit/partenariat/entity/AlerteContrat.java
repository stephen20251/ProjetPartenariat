package com.emit.partenariat.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/** RG3 : alerte générée automatiquement à l'approche de l'expiration d'un contrat. */
@Entity
@Table(name = "alerte_contrat")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class AlerteContrat {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_alerte")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_contrat", nullable = false)
    private Contrat contrat;

    @Column(nullable = false, length = 500)
    private String message;

    @Builder.Default
    @Column(name = "date_alerte", nullable = false)
    private LocalDateTime dateAlerte = LocalDateTime.now();

    @Builder.Default
    @Column(nullable = false)
    private boolean traitee = false;

    @Column(name = "date_traitement")
    private LocalDateTime dateTraitement;
}
