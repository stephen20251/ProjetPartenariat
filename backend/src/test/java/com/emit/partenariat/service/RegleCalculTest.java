package com.emit.partenariat.service;

import com.emit.partenariat.enums.Role;
import com.emit.partenariat.enums.StatutPartenaire;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

/** Tests unitaires des fonctions critiques citées au §8 du cahier des charges. */
class RegleCalculTest {

    @Test
    void rg2StatutPartenaireActifSeulementSiProjetTermine() {
        assertThat(PartenaireService.calculerStatut(true)).isEqualTo(StatutPartenaire.ACTIF);
        assertThat(PartenaireService.calculerStatut(false)).isEqualTo(StatutPartenaire.INACTIF);
    }

    @Test
    void tauxAvancementCalculeSurLesTachesTerminees() {
        assertThat(ProjetService.calculerTaux(0, 0)).isZero();
        assertThat(ProjetService.calculerTaux(4, 1)).isEqualTo(25);
        assertThat(ProjetService.calculerTaux(3, 2)).isEqualTo(67);
        assertThat(ProjetService.calculerTaux(5, 5)).isEqualTo(100);
    }

    @Test
    void messagerieAutoriseeSelonLesRoles() {
        assertThat(MessageService.communicationAutorisee(Role.PARTENAIRE, Role.ADMIN)).isTrue();
        assertThat(MessageService.communicationAutorisee(Role.ETUDIANT, Role.ETUDIANT)).isTrue();
        assertThat(MessageService.communicationAutorisee(Role.PARTENAIRE, Role.ETUDIANT)).isFalse();
        assertThat(MessageService.communicationAutorisee(Role.PARTENAIRE, Role.PARTENAIRE)).isFalse();
    }
}
