package org.mohamed.universitymanagementsystem.Security;

import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.mohamed.universitymanagementsystem.Domain.Entities.Users;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;
import java.util.UUID;


@RequiredArgsConstructor
@Getter
public class UniversityUserDetails implements UserDetails{

    private final Users user ;

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(
                new SimpleGrantedAuthority("ROLE_USER") ,
                new SimpleGrantedAuthority("ROLE_ADMIN") ,
                new SimpleGrantedAuthority("ROLE_Student") ,
                new SimpleGrantedAuthority("ROLE_INSTRUCTOR")
        );
    }

    @Override
    public String getPassword() {
        return user.getHashPassword();
    }

    @Override
    public String getUsername() {
        return user.getEmail();
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return true;
    }

    public UUID getId() {
        return user.getId();
    }
}

