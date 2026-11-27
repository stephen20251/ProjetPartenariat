package com.emit.partenariat.repository;


import com.emit.partenariat.entity.*;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface EquipeRepository extends JpaRepository<Equipe, Long> {

    Optional<Equipe> findByProjetId(Long projetId);
    boolean existsByProjetId(Long projetId);
    List<Equipe> findByProjetPartenaireId(Long partenaireId);
}
