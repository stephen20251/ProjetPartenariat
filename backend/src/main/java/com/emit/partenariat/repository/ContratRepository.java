package com.emit.partenariat.repository;

import com.emit.partenariat.enums.StatutContrat;
import java.time.LocalDate;
import com.emit.partenariat.entity.*;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ContratRepository extends JpaRepository<Contrat, Long> {

    List<Contrat> findByPartenaireId(Long partenaireId);
    List<Contrat> findByStatutInAndDateFinBetween(List<StatutContrat> statuts, LocalDate debut, LocalDate fin);
    List<Contrat> findByStatutInAndDateFinBefore(List<StatutContrat> statuts, LocalDate date);
    long countByStatut(StatutContrat statut);
}
