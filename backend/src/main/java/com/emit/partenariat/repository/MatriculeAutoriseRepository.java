package com.emit.partenariat.repository;


import com.emit.partenariat.entity.*;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MatriculeAutoriseRepository extends JpaRepository<MatriculeAutorise, Long> {

    Optional<MatriculeAutorise> findByNumeroMatricule(String numeroMatricule);
    boolean existsByNumeroMatricule(String numeroMatricule);
}
