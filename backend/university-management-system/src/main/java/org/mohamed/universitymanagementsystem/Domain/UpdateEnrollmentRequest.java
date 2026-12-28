package org.mohamed.universitymanagementsystem.Domain;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class UpdateEnrollmentRequest {

    private BigDecimal numericGrade;
}
