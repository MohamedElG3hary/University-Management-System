package org.mohamed.universitymanagementsystem.Domain;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class CreateUserRequest {

    private String email;
    private String password;
    private String fullName;
    private String phoneNumber;
    private Boolean isActive = true;
}
