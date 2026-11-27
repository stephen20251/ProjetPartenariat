package com.emit.partenariat.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "membre_equipe")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class MembreEquipe {

    @EmbeddedId
    private MembreEquipeId id;

    @MapsId("idEquipe")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_equipe")
    private Equipe equipe;

    @MapsId("idEtudiant")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_etudiant")
    private Etudiant etudiant;

    @Column(length = 80)
    private String role;
}
