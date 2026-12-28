package org.mohamed.universitymanagementsystem.Domain.dtos.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@EqualsAndHashCode(callSuper = true)
@NoArgsConstructor
@AllArgsConstructor
public class CreateInstructorRequestDto extends CreateUserRequestDto {

    @NotNull(message = "Department ID is required.")
    private UUID departmentId;

    @NotBlank(message = "Employee number is required")
    @Size(min = 3, max = 30, message = "Employee number must be between 3 and 30 characters")
    private String employeeNumber;

    @NotBlank(message = "Academic title is required")
    @Size(min = 2, max = 50, message = "Academic title must be between 2 and 50 characters")
    private String academicTitle;
}
