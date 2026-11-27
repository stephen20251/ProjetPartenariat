package com.emit.partenariat.dto;

import com.emit.partenariat.dto.CommonDtos.CompetenceResponse;
import com.emit.partenariat.entity.Commentaire;
import com.emit.partenariat.entity.Connexion;
import com.emit.partenariat.entity.Etudiant;
import com.emit.partenariat.entity.Publication;
import com.emit.partenariat.enums.StatutConnexion;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;
import java.util.List;

public final class SocialDtos {
    private SocialDtos() {
    }

    public record AuteurResponse(Long idEtudiant, String nom, String prenom, String filiere) {
        public static AuteurResponse from(Etudiant e) {
            return new AuteurResponse(e.getId(), e.getNom(), e.getPrenom(), e.getFiliere());
        }
    }

    public record PublicationRequest(@NotBlank String contenu) {
    }

    public record PublicationResponse(Long id, AuteurResponse auteur, String contenu,
                                      LocalDateTime datePublication, long nombreCommentaires) {
        public static PublicationResponse from(Publication p, long nbCommentaires) {
            return new PublicationResponse(p.getId(), AuteurResponse.from(p.getAuteur()), p.getContenu(),
                    p.getDatePublication(), nbCommentaires);
        }
    }

    public record CommentaireRequest(@NotBlank String contenu) {
    }

    public record CommentaireResponse(Long id, Long idPublication, AuteurResponse auteur, String contenu,
                                      LocalDateTime dateCommentaire) {
        public static CommentaireResponse from(Commentaire c) {
            return new CommentaireResponse(c.getId(), c.getPublication().getId(), AuteurResponse.from(c.getAuteur()),
                    c.getContenu(), c.getDateCommentaire());
        }
    }

    public record ConnexionRequest(@NotNull Long idEtudiant) {
    }

    public record ConnexionResponse(Long id, AuteurResponse demandeur, AuteurResponse destinataire,
                                    StatutConnexion statut, LocalDateTime dateDemande) {
        public static ConnexionResponse from(Connexion c) {
            return new ConnexionResponse(c.getId(), AuteurResponse.from(c.getDemandeur()),
                    AuteurResponse.from(c.getDestinataire()), c.getStatut(), c.getDateDemande());
        }
    }

    public record ProfilResponse(Long idEtudiant, String nom, String prenom, String filiere, String niveau,
                                 String bio, List<CompetenceResponse> competences, long nombreConnexions,
                                 StatutConnexion statutConnexionAvecMoi) {
    }
}
