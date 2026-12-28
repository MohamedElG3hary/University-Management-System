package org.mohamed.universitymanagementsystem.Controllers;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.mohamed.universitymanagementsystem.Domain.CreateLoginRequest;
import org.mohamed.universitymanagementsystem.Domain.TokenResult;
import org.mohamed.universitymanagementsystem.Domain.dtos.request.CreateLoginRequestDto;
import org.mohamed.universitymanagementsystem.Domain.dtos.response.GetAuthenticationResponseDto;
import org.mohamed.universitymanagementsystem.Mappers.AuthenticationMapper;
import org.mohamed.universitymanagementsystem.Mappers.LoginMapper;
import org.mohamed.universitymanagementsystem.Services.AuthenticationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth/login")
@RequiredArgsConstructor
public class AuthController {


    private final AuthenticationService authenticationService;
    private final LoginMapper loginMapper;
    private final AuthenticationMapper authenticationMapper;




    @PostMapping
    public ResponseEntity<GetAuthenticationResponseDto> login(
            @Valid @RequestBody CreateLoginRequestDto createLoginRequestDto
            ){

        CreateLoginRequest createLoginRequest = loginMapper.fromCreateLoginRequestDto(createLoginRequestDto);

        UserDetails userDetails = authenticationService.authenticate(createLoginRequest);


        TokenResult tokenResult = authenticationService.generateTokenResult(userDetails);
        GetAuthenticationResponseDto getAuthenticationResponseDto =
                authenticationMapper.toGetAuthenticationResponseDto(tokenResult);


        return ResponseEntity.ok(getAuthenticationResponseDto);




    }


}
