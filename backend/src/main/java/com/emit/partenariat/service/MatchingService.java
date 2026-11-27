package com.emit.partenariat.service;

import com.emit.partenariat.dto.EtudiantDtos.MatchResponse;
import com.emit.partenariat.entity.Competence;
import com.emit.partenariat.exception.BusinessException;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.text.Normalizer;
import java.util.*;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

/**
 * RG4 / RG8 : analyse du CV et calcul de l'adéquation compétences étudiant ↔ compétences requises.
 * <p>
 * 1. Le texte du CV (PDF ou TXT) est extrait puis normalisé (minuscules, sans accents).
 * 2. Chaque compétence du référentiel trouvée comme « mot entier » dans le texte est détectée.
 * 3. Score = |compétences communes| / |compétences requises| × 100.
 */
@Service
public class MatchingService {

    public String extraireTexte(MultipartFile fichier) {
        String nom = Optional.ofNullable(fichier.getOriginalFilename()).orElse("").toLowerCase(Locale.ROOT);
        try {
            if (nom.endsWith(".pdf")) {
                try (PDDocument doc = Loader.loadPDF(fichier.getBytes())) {
                    return new PDFTextStripper().getText(doc);
                }
            }
            if (nom.endsWith(".txt")) {
                return new String(fichier.getBytes(), StandardCharsets.UTF_8);
            }
        } catch (IOException e) {
            throw new BusinessException("Impossible de lire le CV : " + e.getMessage());
        }
        throw new BusinessException("Format de CV non supporté (formats acceptés : .pdf, .txt)");
    }

    public static String normaliser(String texte) {
        if (texte == null) {
            return "";
        }
        String sansAccents = Normalizer.normalize(texte, Normalizer.Form.NFD).replaceAll("\\p{M}", "");
        return sansAccents.toLowerCase(Locale.ROOT).replaceAll("\\s+", " ");
    }

    /** Détecte les compétences du référentiel présentes dans le texte (correspondance sur mot entier). */
    public Set<Competence> detecterCompetences(String texte, Collection<Competence> referentiel) {
        String t = normaliser(texte);
        Set<Competence> trouvees = new LinkedHashSet<>();
        for (Competence c : referentiel) {
            String terme = normaliser(c.getNom()).trim();
            if (terme.isEmpty()) {
                continue;
            }
            Pattern p = Pattern.compile("(?<![\\p{L}\\p{N}])" + Pattern.quote(terme) + "(?![\\p{L}\\p{N}+#])");
            if (p.matcher(t).find()) {
                trouvees.add(c);
            }
        }
        return trouvees;
    }

    /** Score 0..100 ; 0 si aucune compétence n'est requise. */
    public static int score(Set<Competence> competencesEtudiant, Set<Competence> competencesRequises) {
        if (competencesRequises == null || competencesRequises.isEmpty()) {
            return 0;
        }
        long communes = competencesRequises.stream().filter(competencesEtudiant::contains).count();
        return (int) Math.round(communes * 100.0 / competencesRequises.size());
    }

    public static List<String> communes(Set<Competence> etudiant, Set<Competence> requises) {
        return requises.stream().filter(etudiant::contains).map(Competence::getNom).sorted().toList();
    }

    public static List<String> manquantes(Set<Competence> etudiant, Set<Competence> requises) {
        return requises.stream().filter(c -> !etudiant.contains(c)).map(Competence::getNom).sorted().toList();
    }

    public static MatchResponse match(Long id, String titre, String type, Set<Competence> etudiant,
                                      Set<Competence> requises) {
        return new MatchResponse(id, titre, type, score(etudiant, requises), communes(etudiant, requises),
                manquantes(etudiant, requises));
    }

    /** Garde les correspondances au score > 0, triées par score décroissant. */
    public static List<MatchResponse> classer(Collection<MatchResponse> matches) {
        return matches.stream().filter(m -> m.score() > 0)
                .sorted(Comparator.comparingInt(MatchResponse::score).reversed()
                        .thenComparing(MatchResponse::titre, Comparator.nullsLast(String::compareTo)))
                .collect(Collectors.toList());
    }
}
