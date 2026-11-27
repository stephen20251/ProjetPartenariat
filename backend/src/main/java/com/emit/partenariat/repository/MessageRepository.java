package com.emit.partenariat.repository;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import com.emit.partenariat.entity.*;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MessageRepository extends JpaRepository<Message, Long> {

    @Query("select m from Message m where (m.expediteur.id = :a and m.destinataire.id = :b) " +
           "or (m.expediteur.id = :b and m.destinataire.id = :a) order by m.dateEnvoi asc")
    List<Message> findConversation(@Param("a") Long a, @Param("b") Long b);
    List<Message> findByDestinataireIdOrderByDateEnvoiDesc(Long destinataireId);
    List<Message> findByExpediteurIdOrderByDateEnvoiDesc(Long expediteurId);
    long countByDestinataireIdAndLuFalse(Long destinataireId);
    void deleteByExpediteurIdOrDestinataireId(Long expediteurId, Long destinataireId);
}
