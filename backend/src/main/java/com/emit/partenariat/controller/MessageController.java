package com.emit.partenariat.controller;

import com.emit.partenariat.dto.CommonDtos.ContactResponse;
import com.emit.partenariat.dto.MessageDtos.*;
import com.emit.partenariat.service.MessageService;
import lombok.RequiredArgsConstructor;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/messages")
@RequiredArgsConstructor
@Tag(name = "Messagerie")
public class MessageController {

    private final MessageService messageService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public MessageResponse envoyer(@Valid @RequestBody MessageRequest req) {
        return messageService.envoyer(req);
    }

    @GetMapping("/contacts")
    public List<ContactResponse> contacts() {
        return messageService.contacts();
    }

    @GetMapping("/conversation/{idUtilisateur}")
    public List<MessageResponse> conversation(@PathVariable Long idUtilisateur) {
        return messageService.conversation(idUtilisateur);
    }

    @GetMapping("/recus")
    public List<MessageResponse> recus() {
        return messageService.recus();
    }

    @GetMapping("/envoyes")
    public List<MessageResponse> envoyes() {
        return messageService.envoyes();
    }

    @GetMapping("/non-lus")
    public Map<String, Long> nonLus() {
        return Map.of("nonLus", messageService.nonLus());
    }

    @PatchMapping("/{id}/lu")
    public MessageResponse marquerLu(@PathVariable Long id) {
        return messageService.marquerLu(id);
    }
}
