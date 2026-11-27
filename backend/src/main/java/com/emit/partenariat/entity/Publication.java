package com.emit.partenariat.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/** Réseau social interne : publication d'un étudiant. */
@Entity
@Table(name = "publication")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Publication {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_publication")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_auteur", nullable = false)
    private Etudiant auteur;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String contenu;

    @Builder.Default
    @Column(name = "date_publication", nullable = false)
    private LocalDateTime datePublication = LocalDateTime.now();
}
