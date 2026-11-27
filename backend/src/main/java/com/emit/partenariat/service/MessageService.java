package com.emit.partenariat.service;

import com.emit.partenariat.dto.CommonDtos.ContactResponse;
import com.emit.partenariat.dto.MessageDtos.*;
import com.emit.partenariat.entity.Message;
import com.emit.partenariat.entity.Utilisateur;
import com.emit.partenariat.enums.Role;
import com.emit.partenariat.enums.StatutConnexion;
import com.emit.partenariat.exception.BusinessException;
import com.emit.partenariat.exception.ForbiddenException;
import com.emit.partenariat.exception.NotFoundException;
import com.emit.partenariat.repository.ConnexionRepository;
import com.emit.partenariat.repository.MessageRepository;
import com.emit.partenariat.repository.UtilisateurRepository;
import com.emit.partenariat.security.CurrentUser;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

/**
 * Messagerie : Partenaire ↔ Admin, Étudiant ↔ Admin, Étudiant ↔ Étudiant.
 */
@Service
@Transactional
@RequiredArgsConstructor
public class MessageService {

    private final MessageRepository messageRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final ConnexionRepository connexionRepository;
    private final CurrentUser currentUser;

    public MessageResponse envoyer(MessageRequest req) {
        Utilisateur exp = currentUser.utilisateur();
        Utilisateur dest = utilisateurRepository.findById(req.destinataireId())
                .orElseThrow(() -> NotFoundException.of("Utilisateur", req.destinataireId()));
        if (exp.getId().equals(dest.getId())) {
            throw new BusinessException("Impossible de s'envoyer un message à soi-même");
        }
        if (!communicationAutorisee(exp.getRole(), dest.getRole())) {
            throw new ForbiddenException("Messagerie non autorisée entre " + exp.getRole() + " et " + dest.getRole());
        }
        return MessageResponse.from(messageRepository.save(
                Message.builder().expediteur(exp).destinataire(dest).contenu(req.contenu()).build()));
    }

    static boolean communicationAutorisee(Role a, Role b) {
        if (a == Role.ADMIN || b == Role.ADMIN) {
            return true;
        }
        return a == Role.ETUDIANT && b == Role.ETUDIANT;
    }

    /** Fil de discussion avec un utilisateur ; les messages reçus sont marqués comme lus. */
    public List<MessageResponse> conversation(Long autreUtilisateurId) {
        Long moi = currentUser.id();
        List<Message> msgs = messageRepository.findConversation(moi, autreUtilisateurId);
        msgs.stream().filter(m -> m.getDestinataire().getId().equals(moi)).forEach(m -> m.setLu(true));
        return msgs.stream().map(MessageResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<MessageResponse> recus() {
        return messageRepository.findByDestinataireIdOrderByDateEnvoiDesc(currentUser.id()).stream()
                .map(MessageResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<MessageResponse> envoyes() {
        return messageRepository.findByExpediteurIdOrderByDateEnvoiDesc(currentUser.id()).stream()
                .map(MessageResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public long nonLus() {
        return messageRepository.countByDestinataireIdAndLuFalse(currentUser.id());
    }

    public MessageResponse marquerLu(Long id) {
        Message m = messageRepository.findById(id).orElseThrow(() -> NotFoundException.of("Message", id));
        if (!m.getDestinataire().getId().equals(currentUser.id())) {
            throw new ForbiddenException("Ce message ne vous est pas destiné");
        }
        m.setLu(true);
        return MessageResponse.from(m);
    }

    /** Contacts joignables par l'utilisateur connecté. */
    @Transactional(readOnly = true)
    public List<ContactResponse> contacts() {
        List<Utilisateur> contacts = new ArrayList<>();
        switch (currentUser.role()) {
            case ADMIN -> utilisateurRepository.findAll().stream()
                    .filter(u -> !u.getId().equals(currentUser.id())).forEach(contacts::add);
            case PARTENAIRE -> contacts.addAll(utilisateurRepository.findByRole(Role.ADMIN));
            case ETUDIANT -> {
                contacts.addAll(utilisateurRepository.findByRole(Role.ADMIN));
                Long moi = currentUser.etudiant().getId();
                connexionRepository.findByEtudiantAndStatut(moi, StatutConnexion.ACCEPTEE).forEach(c -> {
                    var autre = c.getDemandeur().getId().equals(moi) ? c.getDestinataire() : c.getDemandeur();
                    if (autre.getUtilisateur() != null) {
                        contacts.add(autre.getUtilisateur());
                    }
                });
            }
        }
        return contacts.stream().map(ContactResponse::from).toList();
    }
}
