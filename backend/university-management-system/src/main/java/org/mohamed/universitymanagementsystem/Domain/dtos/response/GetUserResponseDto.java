package org.mohamed.universitymanagementsystem.Domain.dtos.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class GetUserResponseDto {

    private UUID id;
    private String fullName;
    private String email;
    private String phoneNumber;
    private String role;
    private Boolean isActive;
}
