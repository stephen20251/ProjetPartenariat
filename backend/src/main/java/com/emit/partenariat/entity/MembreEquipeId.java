package com.emit.partenariat.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.*;

import java.io.Serializable;

@Embeddable
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @EqualsAndHashCode
public class MembreEquipeId implements Serializable {

    @Column(name = "id_equipe")
    private Long idEquipe;

    @Column(name = "id_etudiant")
    private Long idEtudiant;
}
