package com.emit.partenariat.repository;


import com.emit.partenariat.entity.*;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface OffreRepository extends JpaRepository<Offre, Long> {

    List<Offre> findByPartenaireId(Long partenaireId);
    List<Offre> findAllByOrderByDatePublicationDesc();
}
