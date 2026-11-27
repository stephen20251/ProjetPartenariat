package com.emit.partenariat.repository;


import com.emit.partenariat.entity.*;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AlerteContratRepository extends JpaRepository<AlerteContrat, Long> {

    List<AlerteContrat> findByTraiteeOrderByDateAlerteDesc(boolean traitee);
    List<AlerteContrat> findAllByOrderByDateAlerteDesc();
    boolean existsByContratIdAndTraiteeFalse(Long contratId);
    long countByTraiteeFalse();
    void deleteByContratId(Long contratId);
    List<AlerteContrat> findByContratIdAndTraiteeFalse(Long contratId);
}
