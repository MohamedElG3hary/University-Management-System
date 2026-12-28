package org.mohamed.universitymanagementsystem.Security;

import lombok.RequiredArgsConstructor;
import org.mohamed.universitymanagementsystem.Domain.Entities.Users;
import org.mohamed.universitymanagementsystem.Repositories.UserRepository;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;

@RequiredArgsConstructor
public class UniversityUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        Users user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with email: " + email));
        return new UniversityUserDetails(user);
    }
}
