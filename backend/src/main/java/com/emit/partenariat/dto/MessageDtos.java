package com.emit.partenariat.dto;

import com.emit.partenariat.entity.Message;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

public final class MessageDtos {
    private MessageDtos() {
    }

    /** destinataireId = id de l'Utilisateur destinataire (voir GET /api/messages/contacts). */
    public record MessageRequest(@NotNull Long destinataireId, @NotBlank String contenu) {
    }

    public record MessageResponse(Long id, Long expediteurId, String expediteurNom, Long destinataireId,
                                  String destinataireNom, String contenu, LocalDateTime dateEnvoi, boolean lu) {
        public static MessageResponse from(Message m) {
            return new MessageResponse(m.getId(), m.getExpediteur().getId(), m.getExpediteur().getNomAffiche(),
                    m.getDestinataire().getId(), m.getDestinataire().getNomAffiche(), m.getContenu(),
                    m.getDateEnvoi(), m.isLu());
        }
    }
}
