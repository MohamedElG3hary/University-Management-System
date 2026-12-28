package org.mohamed.universitymanagementsystem.Domain.dtos.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.UUID;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class GetEnrollmentResponseDto {

    private UUID id;
    private String status;
    private BigDecimal numericGrade;
    private String letterGrade;
    private BigDecimal gradePoints;
}
