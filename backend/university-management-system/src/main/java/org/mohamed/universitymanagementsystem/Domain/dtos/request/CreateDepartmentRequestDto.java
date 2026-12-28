package org.mohamed.universitymanagementsystem.Domain.dtos.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;



@AllArgsConstructor
@NoArgsConstructor
@Data
public class CreateDepartmentRequestDto {

    @NotBlank(message = "Department code is required.")
    @Size(min = 2, max = 10, message = "Department code must be between 2 and 10 characters.")
    @Pattern(regexp = "^[A-Z0-9]+$", message = "Department code must contain only uppercase letters and numbers.")
    private String code;

    @NotBlank(message = "Department name is required.")
    @Size(min = 3, max = 100, message = "Department name must be between 3 and 100 characters.")
    private String name;

    private Boolean isActive;



}
