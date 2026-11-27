package com.emit.partenariat.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/** RG1 : liste des numéros matricule validés par l'établissement. */
@Entity
@Table(name = "matricule_autorise")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class MatriculeAutorise {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "numero_matricule", nullable = false, unique = true, length = 50)
    private String numeroMatricule;

    @Builder.Default
    @Column(nullable = false)
    private boolean utilise = false;

    @Builder.Default
    @Column(name = "date_ajout", nullable = false)
    private LocalDateTime dateAjout = LocalDateTime.now();
}
