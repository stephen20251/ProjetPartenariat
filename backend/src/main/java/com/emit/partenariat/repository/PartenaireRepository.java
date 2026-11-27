package com.emit.partenariat.repository;


import com.emit.partenariat.entity.*;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PartenaireRepository extends JpaRepository<Partenaire, Long> {

    Optional<Partenaire> findByUtilisateurId(Long utilisateurId);
    long countByStatut(com.emit.partenariat.enums.StatutPartenaire statut);
}
