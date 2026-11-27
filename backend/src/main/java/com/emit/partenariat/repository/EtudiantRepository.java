package com.emit.partenariat.repository;


import com.emit.partenariat.entity.*;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface EtudiantRepository extends JpaRepository<Etudiant, Long> {

    Optional<Etudiant> findByNumeroMatricule(String numeroMatricule);
    Optional<Etudiant> findByUtilisateurId(Long utilisateurId);
    boolean existsByNumeroMatricule(String numeroMatricule);
}
