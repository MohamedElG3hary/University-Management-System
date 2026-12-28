package org.mohamed.universitymanagementsystem.Services;

import org.mohamed.universitymanagementsystem.Domain.CreateLoginRequest;
import org.mohamed.universitymanagementsystem.Domain.TokenResult;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Map;

public interface AuthenticationService {

    UserDetails authenticate(CreateLoginRequest createLoginRequest);
    String generateToken(UserDetails userDetails);
    UserDetails validateToken(String token);

    TokenResult generateTokenResult(UserDetails userDetails);

}
