package com.emit.partenariat.security;

import com.emit.partenariat.entity.Utilisateur;
import com.emit.partenariat.enums.Role;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;

public class UtilisateurPrincipal implements UserDetails {

    private final Long id;
    private final String login;
    private final String motDePasse;
    private final Role role;
    private final boolean actif;

    public UtilisateurPrincipal(Utilisateur u) {
        this.id = u.getId();
        this.login = u.getLogin();
        this.motDePasse = u.getMotDePasse();
        this.role = u.getRole();
        this.actif = u.isActif();
    }

    public Long getId() {
        return id;
    }

    public Role getRole() {
        return role;
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
    }

    @Override
    public String getPassword() {
        return motDePasse;
    }

    @Override
    public String getUsername() {
        return login;
    }

    @Override
    public boolean isEnabled() {
        return actif;
    }
}
