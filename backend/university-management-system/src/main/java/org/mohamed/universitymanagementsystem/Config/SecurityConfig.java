package org.mohamed.universitymanagementsystem.Config;

import org.mohamed.universitymanagementsystem.Domain.Entities.Admin;
import org.mohamed.universitymanagementsystem.Domain.Entities.Role;
import org.mohamed.universitymanagementsystem.Domain.Entities.Users;
import org.mohamed.universitymanagementsystem.Repositories.UserRepository;
import org.mohamed.universitymanagementsystem.Security.JwtAuthenticationFilter;
import org.mohamed.universitymanagementsystem.Security.UniversityUserDetailsService;
import org.mohamed.universitymanagementsystem.Services.AuthenticationService;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public JwtAuthenticationFilter jwtAuthenticationFilter(AuthenticationService authenticationService) {
        return new JwtAuthenticationFilter(authenticationService);
    }

    @Bean
    public UserDetailsService userDetailsService(UserRepository userRepository) {
        UniversityUserDetailsService universityUserDetailsService = new UniversityUserDetailsService(userRepository);

        String email = "mohamed@test.com";
        userRepository.findByEmail(email).orElseGet(() -> {
            Users newUser = Admin.builder()
                    .fullName("Mohamed")
                    .email(email)
                    .hashPassword(passwordEncoder().encode("password"))
                    .phoneNumber("01000001234").role(Role.ADMIN).isActive(true)
                    .build();
            return userRepository.save(newUser);
        });

        return universityUserDetailsService;
    }


    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http , JwtAuthenticationFilter jwtAuthenticationFilter
    ) throws Exception {
        http
                .csrf(csrf -> csrf.disable())
                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
                )
                .authorizeHttpRequests(authorize -> authorize
                        .requestMatchers(HttpMethod.POST , "/api/v1/auth/login").permitAll()

                        .requestMatchers("/api/v1/admin/**").hasRole("ADMIN")
                        .requestMatchers("/api/v1/instructors/**").hasAnyRole("INSTRUCTOR", "ADMIN")
                        .requestMatchers("/api/v1/students/**").hasAnyRole("STUDENT", "ADMIN")

                        .requestMatchers(HttpMethod.GET, "/api/v1/courses/**", "/api/v1/departments/**", "/api/v1/semesters/**")
                        .authenticated()

                        .requestMatchers("/api/v1/courses/**", "/api/v1/departments/**", "/api/v1/semesters/**")
                        .hasRole("ADMIN")

                        .anyRequest().authenticated()
                ).addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class)
        ;

        return http.build();
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }



}
