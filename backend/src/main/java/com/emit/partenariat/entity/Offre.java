package com.emit.partenariat.entity;

import com.emit.partenariat.enums.TypeOffre;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "offre")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Offre {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_offre")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_partenaire", nullable = false)
    private Partenaire partenaire;

    @Column(nullable = false, length = 200)
    private String titre;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private TypeOffre type;

    @Builder.Default
    @Column(name = "date_publication", nullable = false)
    private LocalDate datePublication = LocalDate.now();

    @Builder.Default
    @ManyToMany
    @JoinTable(name = "offre_competence",
            joinColumns = @JoinColumn(name = "id_offre"),
            inverseJoinColumns = @JoinColumn(name = "id_competence"))
    private Set<Competence> competencesRequises = new HashSet<>();
}
