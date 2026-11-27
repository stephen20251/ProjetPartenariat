package com.emit.partenariat.repository;


import com.emit.partenariat.entity.*;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    List<Notification> findByDestinataireIdOrderByDateCreationDesc(Long utilisateurId);
    long countByDestinataireIdAndLueFalse(Long utilisateurId);
    void deleteByDestinataireId(Long utilisateurId);
}
