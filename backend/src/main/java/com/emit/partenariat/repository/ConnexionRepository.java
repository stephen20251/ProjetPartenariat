package com.emit.partenariat.repository;

import com.emit.partenariat.enums.StatutConnexion;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import com.emit.partenariat.entity.*;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ConnexionRepository extends JpaRepository<Connexion, Long> {

    @Query("select c from Connexion c where (c.demandeur.id = :a and c.destinataire.id = :b) " +
           "or (c.demandeur.id = :b and c.destinataire.id = :a)")
    Optional<Connexion> findBetween(@Param("a") Long a, @Param("b") Long b);
    @Query("select c from Connexion c where (c.demandeur.id = :id or c.destinataire.id = :id) and c.statut = :statut")
    List<Connexion> findByEtudiantAndStatut(@Param("id") Long etudiantId, @Param("statut") StatutConnexion statut);
    List<Connexion> findByDestinataireIdAndStatut(Long etudiantId, StatutConnexion statut);
    void deleteByDemandeurIdOrDestinataireId(Long demandeurId, Long destinataireId);
}
