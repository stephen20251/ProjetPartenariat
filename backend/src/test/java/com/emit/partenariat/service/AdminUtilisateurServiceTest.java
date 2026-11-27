package com.emit.partenariat.service;

import com.emit.partenariat.dto.AdminUtilisateurDtos.CreationUtilisateurRequest;
import com.emit.partenariat.entity.Utilisateur;
import com.emit.partenariat.enums.Role;
import com.emit.partenariat.exception.BusinessException;
import com.emit.partenariat.repository.EtudiantRepository;
import com.emit.partenariat.repository.MatriculeAutoriseRepository;
import com.emit.partenariat.repository.PartenaireRepository;
import com.emit.partenariat.repository.UtilisateurRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AdminUtilisateurServiceTest {

    @Mock
    private UtilisateurRepository utilisateurRepository;
    @Mock
    private PartenaireRepository partenaireRepository;
    @Mock
    private EtudiantRepository etudiantRepository;
    @Mock
    private MatriculeAutoriseRepository matriculeRepository;
    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private AdminUtilisateurService service;

    @Test
    void refuseDeDesactiverLeDernierAdministrateurActif() {
        Utilisateur admin = Utilisateur.builder()
                .id(4L)
                .login("admin@emit.mg")
                .role(Role.ADMIN)
                .actif(true)
                .build();
        when(utilisateurRepository.findById(4L)).thenReturn(Optional.of(admin));
        when(utilisateurRepository.findByRole(Role.ADMIN)).thenReturn(List.of(admin));

        assertThrows(BusinessException.class, () -> service.changerEtat(4L, false));

        verify(utilisateurRepository, never()).save(any());
        assertEquals(true, admin.isActif());
    }

    @Test
    void desactiveUnAdministrateurSiUnAutreResteActif() {
        Utilisateur cible = Utilisateur.builder()
                .id(4L)
                .login("admin@emit.mg")
                .role(Role.ADMIN)
                .nomAffiche("Admin cible")
                .actif(true)
                .build();
        Utilisateur autre = Utilisateur.builder()
                .id(5L)
                .login("autre@emit.mg")
                .role(Role.ADMIN)
                .actif(true)
                .build();
        when(utilisateurRepository.findById(4L)).thenReturn(Optional.of(cible));
        when(utilisateurRepository.findByRole(Role.ADMIN)).thenReturn(List.of(cible, autre));
        when(partenaireRepository.findByUtilisateurId(4L)).thenReturn(Optional.empty());
        when(etudiantRepository.findByUtilisateurId(4L)).thenReturn(Optional.empty());

        var resultat = service.changerEtat(4L, false);

        assertEquals(false, resultat.actif());
        assertEquals(false, cible.isActif());
    }

    @Test
    void creationAdminEncodeLeMotDePasseEtNeRetournePasSaValeur() {
        CreationUtilisateurRequest requete = new CreationUtilisateurRequest(
                Role.ADMIN,
                "ADMIN@emit.mg",
                "secret1",
                "Rakoto",
                "Aina",
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null);
        when(utilisateurRepository.existsByLogin("admin@emit.mg")).thenReturn(false);
        when(passwordEncoder.encode("secret1")).thenReturn("hachage");
        when(utilisateurRepository.save(any(Utilisateur.class))).thenAnswer(invocation -> {
            Utilisateur utilisateur = invocation.getArgument(0);
            utilisateur.setId(7L);
            return utilisateur;
        });
        when(partenaireRepository.findByUtilisateurId(7L)).thenReturn(Optional.empty());
        when(etudiantRepository.findByUtilisateurId(7L)).thenReturn(Optional.empty());

        var resultat = service.creer(requete);

        assertEquals(7L, resultat.id());
        assertEquals("admin@emit.mg", resultat.login());
        assertEquals(Role.ADMIN, resultat.role());
        assertEquals("Aina Rakoto", resultat.nomAffiche());
        verify(utilisateurRepository).save(any(Utilisateur.class));
    }
}
