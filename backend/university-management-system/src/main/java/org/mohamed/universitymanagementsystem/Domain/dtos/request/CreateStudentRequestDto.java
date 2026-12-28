package org.mohamed.universitymanagementsystem.Domain.dtos.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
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
public class CreateStudentRequestDto extends CreateUserRequestDto {

    @NotNull(message = "Department ID is required.")
    private UUID departmentId;

    @NotBlank(message = "Student number is required")
    @Size(min = 3, max = 30, message = "Student number must be between 3 and 30 characters")
    private String studentNumber;

    @NotNull(message = "Academic level is required")
    @Min(value = 1, message = "Academic level must be at least 1")
    @Max(value = 7, message = "Academic level cannot exceed 7")
    private Integer academicLevel;
}
