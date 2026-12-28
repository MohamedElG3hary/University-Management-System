package org.mohamed.universitymanagementsystem.Domain.dtos.request;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UpdateEnrollmentRequestDto {

    @NotNull(message = "Numeric grade is required")
    @DecimalMin(value = "0.0", message = "Numeric grade cannot be less than 0")
    @DecimalMax(value = "100.0", message = "Numeric grade cannot exceed 100")
    private BigDecimal numericGrade;
}
