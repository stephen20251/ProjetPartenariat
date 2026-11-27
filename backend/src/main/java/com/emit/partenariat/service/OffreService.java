package com.emit.partenariat.service;

import com.emit.partenariat.dto.OffreDtos.*;
import com.emit.partenariat.entity.Offre;
import com.emit.partenariat.entity.Partenaire;
import com.emit.partenariat.enums.Role;
import com.emit.partenariat.enums.TypeOffre;
import com.emit.partenariat.exception.BusinessException;
import com.emit.partenariat.exception.ForbiddenException;
import com.emit.partenariat.exception.NotFoundException;
import com.emit.partenariat.repository.OffreRepository;
import com.emit.partenariat.security.CurrentUser;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
@RequiredArgsConstructor
public class OffreService {

    private final OffreRepository offreRepository;
    private final PartenaireService partenaireService;
    private final ReferentielService referentielService;
    private final CurrentUser currentUser;

    private Offre offre(Long id) {
        return offreRepository.findById(id).orElseThrow(() -> NotFoundException.of("Offre", id));
    }

    private Offre offreModifiable(Long id) {
        Offre o = offre(id);
        if (!currentUser.isAdmin() && !(currentUser.role() == Role.PARTENAIRE
                && o.getPartenaire().getId().equals(currentUser.partenaire().getId()))) {
            throw new ForbiddenException("Cette offre ne vous appartient pas");
        }
        return o;
    }

    @Transactional(readOnly = true)
    public List<OffreResponse> lister(TypeOffre type, Long idPartenaire) {
        List<Offre> offres = idPartenaire != null ? offreRepository.findByPartenaireId(idPartenaire)
                : offreRepository.findAllByOrderByDatePublicationDesc();
        return offres.stream().filter(o -> type == null || o.getType() == type).map(OffreResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public OffreResponse get(Long id) {
        return OffreResponse.from(offre(id));
    }

    public OffreResponse creer(OffreRequest req) {
        Partenaire p;
        if (currentUser.isAdmin()) {
            if (req.idPartenaire() == null) {
                throw new BusinessException("idPartenaire est obligatoire");
            }
            p = partenaireService.partenaire(req.idPartenaire());
        } else {
            p = currentUser.partenaire();
        }
        return OffreResponse.from(offreRepository.save(Offre.builder().partenaire(p).titre(req.titre())
                .description(req.description()).type(req.type())
                .competencesRequises(referentielService.competences(req.competencesRequises())).build()));
    }

    public OffreResponse modifier(Long id, OffreRequest req) {
        Offre o = offreModifiable(id);
        o.setTitre(req.titre());
        o.setDescription(req.description());
        o.setType(req.type());
        if (req.competencesRequises() != null) {
            o.setCompetencesRequises(referentielService.competences(req.competencesRequises()));
        }
        return OffreResponse.from(o);
    }

    public void supprimer(Long id) {
        offreRepository.delete(offreModifiable(id));
    }
}
