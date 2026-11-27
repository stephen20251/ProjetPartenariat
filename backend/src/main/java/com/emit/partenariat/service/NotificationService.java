package com.emit.partenariat.service;

import com.emit.partenariat.dto.CommonDtos.NotificationResponse;
import com.emit.partenariat.entity.Notification;
import com.emit.partenariat.entity.Utilisateur;
import com.emit.partenariat.enums.Role;
import com.emit.partenariat.exception.ForbiddenException;
import com.emit.partenariat.exception.NotFoundException;
import com.emit.partenariat.repository.NotificationRepository;
import com.emit.partenariat.repository.UtilisateurRepository;
import com.emit.partenariat.security.CurrentUser;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final CurrentUser currentUser;

    public void notifier(Utilisateur destinataire, String contenu) {
        if (destinataire == null) {
            return;
        }
        notificationRepository.save(Notification.builder().destinataire(destinataire).contenu(contenu).build());
    }

    public void notifierAdmins(String contenu) {
        utilisateurRepository.findByRole(Role.ADMIN).forEach(a -> notifier(a, contenu));
    }

    @Transactional(readOnly = true)
    public List<NotificationResponse> mesNotifications() {
        return notificationRepository.findByDestinataireIdOrderByDateCreationDesc(currentUser.id()).stream()
                .map(NotificationResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public long nombreNonLues() {
        return notificationRepository.countByDestinataireIdAndLueFalse(currentUser.id());
    }

    public NotificationResponse marquerLue(Long id) {
        Notification n = notificationRepository.findById(id).orElseThrow(() -> NotFoundException.of("Notification", id));
        if (!n.getDestinataire().getId().equals(currentUser.id())) {
            throw new ForbiddenException("Cette notification ne vous appartient pas");
        }
        n.setLue(true);
        return NotificationResponse.from(n);
    }

    public void toutMarquerLu() {
        notificationRepository.findByDestinataireIdOrderByDateCreationDesc(currentUser.id())
                .forEach(n -> n.setLue(true));
    }
}
