package com.emit.partenariat.entity;

import jakarta.persistence.*;
import lombok.*;

/** Référentiel de compétences, utilisé par le matching CV ↔ projets / offres. */
@Entity
@Table(name = "competence")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
public class Competence {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_competence")
    @EqualsAndHashCode.Include
    private Long id;

    @Column(nullable = false, unique = true, length = 80)
    private String nom;
}
