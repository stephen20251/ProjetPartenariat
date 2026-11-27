package com.emit.partenariat.service;

import com.emit.partenariat.dto.CommonDtos.*;
import com.emit.partenariat.entity.Competence;
import com.emit.partenariat.entity.MatriculeAutorise;
import com.emit.partenariat.entity.Responsable;
import com.emit.partenariat.exception.BusinessException;
import com.emit.partenariat.exception.NotFoundException;
import com.emit.partenariat.repository.CompetenceRepository;
import com.emit.partenariat.repository.MatriculeAutoriseRepository;
import com.emit.partenariat.repository.ResponsableRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

/** Référentiels gérés par l'admin : compétences, responsables, matricules validés (RG1). */
@Service
@Transactional
@RequiredArgsConstructor
public class ReferentielService {

    private final CompetenceRepository competenceRepository;
    private final ResponsableRepository responsableRepository;
    private final MatriculeAutoriseRepository matriculeRepository;

    // ---------- Compétences ----------

    @Transactional(readOnly = true)
    public List<CompetenceResponse> competences() {
        return competenceRepository.findAll(Sort.by("nom")).stream().map(CompetenceResponse::from).toList();
    }

    public CompetenceResponse creerCompetence(CompetenceRequest req) {
        String nom = req.nom().trim();
        if (competenceRepository.findByNomIgnoreCase(nom).isPresent()) {
            throw new BusinessException("La compétence existe déjà : " + nom);
        }
        return CompetenceResponse.from(competenceRepository.save(Competence.builder().nom(nom).build()));
    }

    public void supprimerCompetence(Long id) {
        competenceRepository.delete(competence(id));
    }

    public Competence competence(Long id) {
        return competenceRepository.findById(id).orElseThrow(() -> NotFoundException.of("Compétence", id));
    }

    public Set<Competence> competences(Collection<Long> ids) {
        if (ids == null) {
            return new HashSet<>();
        }
        Set<Competence> result = new HashSet<>();
        ids.forEach(id -> result.add(competence(id)));
        return result;
    }

    // ---------- Responsables ----------

    @Transactional(readOnly = true)
    public List<ResponsableResponse> responsables() {
        return responsableRepository.findAll(Sort.by("nom")).stream().map(ResponsableResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public ResponsableResponse getResponsable(Long id) {
        return ResponsableResponse.from(responsable(id));
    }

    public Responsable responsable(Long id) {
        return responsableRepository.findById(id).orElseThrow(() -> NotFoundException.of("Responsable", id));
    }

    public ResponsableResponse creerResponsable(ResponsableRequest req) {
        return ResponsableResponse.from(responsableRepository.save(Responsable.builder()
                .nom(req.nom()).email(req.email()).zoneDeResponsabilite(req.zoneDeResponsabilite()).build()));
    }

    public ResponsableResponse modifierResponsable(Long id, ResponsableRequest req) {
        Responsable r = responsable(id);
        r.setNom(req.nom());
        r.setEmail(req.email());
        r.setZoneDeResponsabilite(req.zoneDeResponsabilite());
        return ResponsableResponse.from(r);
    }

    public void supprimerResponsable(Long id) {
        responsableRepository.delete(responsable(id));
    }

    // ---------- Matricules validés (RG1) ----------

    @Transactional(readOnly = true)
    public List<MatriculeResponse> matricules() {
        return matriculeRepository.findAll(Sort.by("numeroMatricule")).stream().map(MatriculeResponse::from).toList();
    }

    /** Ajoute une liste de matricules ; les doublons sont ignorés. */
    public List<MatriculeResponse> ajouterMatricules(MatriculesRequest req) {
        List<MatriculeResponse> ajoutes = new ArrayList<>();
        for (String brut : new LinkedHashSet<>(req.matricules())) {
            String m = brut.trim().toUpperCase();
            if (!m.isEmpty() && !matriculeRepository.existsByNumeroMatricule(m)) {
                ajoutes.add(MatriculeResponse.from(
                        matriculeRepository.save(MatriculeAutorise.builder().numeroMatricule(m).build())));
            }
        }
        return ajoutes;
    }

    public void supprimerMatricule(Long id) {
        MatriculeAutorise m = matriculeRepository.findById(id).orElseThrow(() -> NotFoundException.of("Matricule", id));
        if (m.isUtilise()) {
            throw new BusinessException("Ce matricule est associé à un compte étudiant");
        }
        matriculeRepository.delete(m);
    }
}
