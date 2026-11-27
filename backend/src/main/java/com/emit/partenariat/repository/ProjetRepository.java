package com.emit.partenariat.repository;

import com.emit.partenariat.enums.StatutProjet;
import com.emit.partenariat.entity.*;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProjetRepository extends JpaRepository<Projet, Long> {

    List<Projet> findByPartenaireId(Long partenaireId);
    List<Projet> findByPartenaireIdAndStatut(Long partenaireId, StatutProjet statut);
    List<Projet> findByStatut(StatutProjet statut);
    List<Projet> findByStatutIn(List<StatutProjet> statuts);
    boolean existsByPartenaireIdAndStatut(Long partenaireId, StatutProjet statut);
    long countByStatut(StatutProjet statut);
    long countByPartenaireId(Long partenaireId);
}
