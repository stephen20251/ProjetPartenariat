package com.emit.partenariat.repository;

import com.emit.partenariat.enums.StatutTache;
import com.emit.partenariat.entity.*;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TacheRepository extends JpaRepository<Tache, Long> {

    List<Tache> findByProjetId(Long projetId);
    List<Tache> findByEtudiantId(Long etudiantId);
    long countByProjetId(Long projetId);
    long countByProjetIdAndStatut(Long projetId, StatutTache statut);
    long countByStatut(StatutTache statut);
    long countByDateEcheanceBeforeAndStatutNot(java.time.LocalDate date, StatutTache statut);
}
