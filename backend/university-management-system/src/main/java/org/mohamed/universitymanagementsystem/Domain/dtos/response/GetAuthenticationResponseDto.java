package org.mohamed.universitymanagementsystem.Domain.dtos.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@AllArgsConstructor
@NoArgsConstructor
@Data
@Builder
public class GetAuthenticationResponseDto {
    private String token;
    private long expiresIn;
}
