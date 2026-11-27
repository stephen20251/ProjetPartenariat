package com.emit.partenariat.repository;


import com.emit.partenariat.entity.*;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CommentaireRepository extends JpaRepository<Commentaire, Long> {

    List<Commentaire> findByPublicationIdOrderByDateCommentaireAsc(Long publicationId);
    long countByPublicationId(Long publicationId);
    void deleteByPublicationId(Long publicationId);
    void deleteByAuteurId(Long etudiantId);
}
