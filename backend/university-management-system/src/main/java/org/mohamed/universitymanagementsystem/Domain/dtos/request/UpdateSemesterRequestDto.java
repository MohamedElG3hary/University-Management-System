package org.mohamed.universitymanagementsystem.Domain.dtos.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class UpdateSemesterRequestDto {
    @NotBlank(message = "Semester name is required.")
    @Size(min = 3, max = 100, message = "Semester name must be between 3 and 100 characters.")
    private String name;

    @NotNull(message = "Start date is required.")
    private LocalDate startDate;

    @NotNull(message = "End date is required.")
    private LocalDate endDate;

    @NotNull(message = "Active status is required.")
    private Boolean isActive;



}
