package com.emit.partenariat.scheduler;

import com.emit.partenariat.service.ContratService;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/** RG3 : vérification quotidienne (et au démarrage) des contrats arrivant à expiration. */
@Component
@RequiredArgsConstructor
public class ContratScheduler {

    private final ContratService contratService;

    @EventListener(ApplicationReadyEvent.class)
    public void auDemarrage() {
        contratService.verifierExpirations();
    }

    @Scheduled(cron = "${app.contrats.cron}")
    public void quotidien() {
        contratService.verifierExpirations();
    }
}
