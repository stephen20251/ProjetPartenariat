package com.emit.partenariat.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "responsable")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Responsable {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_responsable")
    private Long id;

    @Column(nullable = false, length = 150)
    private String nom;

    @Column(length = 150)
    private String email;

    @Column(name = "zone_de_responsabilite", length = 200)
    private String zoneDeResponsabilite;
}
