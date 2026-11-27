package com.emit.partenariat.repository;


import com.emit.partenariat.entity.*;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PublicationRepository extends JpaRepository<Publication, Long> {

    List<Publication> findAllByOrderByDatePublicationDesc();
    List<Publication> findByAuteurIdOrderByDatePublicationDesc(Long etudiantId);
}
