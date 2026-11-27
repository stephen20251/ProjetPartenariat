package com.emit.partenariat.service;

import com.emit.partenariat.dto.EtudiantDtos.MatchResponse;
import com.emit.partenariat.entity.Competence;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;

class MatchingServiceTest {

    private final MatchingService service = new MatchingService();

    private static Competence c(long id, String nom) {
        return Competence.builder().id(id).nom(nom).build();
    }

    private final Competence java = c(1, "Java");
    private final Competence js = c(2, "JavaScript");
    private final Competence spring = c(3, "Spring Boot");
    private final Competence cpp = c(4, "C++");
    private final Competence reseaux = c(5, "Réseaux");
    private final List<Competence> referentiel = List.of(java, js, spring, cpp, reseaux);

    @Test
    void detecteLesCompetencesSurMotEntierSansConfondreJavaEtJavaScript() {
        Set<Competence> trouvees = service.detecterCompetences(
                "Développeur JavaScript, notions de SPRING BOOT et de reseaux informatiques", referentiel);
        assertThat(trouvees).containsExactlyInAnyOrder(js, spring, reseaux);
    }

    @Test
    void detecteLesCompetencesAvecSymboles() {
        assertThat(service.detecterCompetences("Expérience en C++ et Java.", referentiel))
                .containsExactlyInAnyOrder(cpp, java);
    }

    @Test
    void scoreEstLeRatioDesCompetencesRequisesPossedees() {
        assertThat(MatchingService.score(Set.of(java, spring), Set.of(java, spring, js, cpp))).isEqualTo(50);
        assertThat(MatchingService.score(Set.of(java), Set.of(java))).isEqualTo(100);
        assertThat(MatchingService.score(Set.of(java), Set.of(js))).isZero();
        assertThat(MatchingService.score(Set.of(java), Set.of())).isZero();
    }

    @Test
    void classerExclutLesScoresNulsEtTrieParScoreDecroissant() {
        List<MatchResponse> res = MatchingService.classer(List.of(
                MatchingService.match(1L, "A", "PROJET", Set.of(java), Set.of(java, js)),
                MatchingService.match(2L, "B", "PROJET", Set.of(java), Set.of(java)),
                MatchingService.match(3L, "C", "PROJET", Set.of(java), Set.of(cpp))));
        assertThat(res).extracting(MatchResponse::id).containsExactly(2L, 1L);
        assertThat(res.get(1).competencesManquantes()).containsExactly("JavaScript");
    }
}
