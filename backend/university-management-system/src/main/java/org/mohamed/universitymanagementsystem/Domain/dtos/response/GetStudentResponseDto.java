package org.mohamed.universitymanagementsystem.Domain.dtos.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class GetStudentResponseDto {

    private UUID id;
    private String fullName;
    private String email;
    private String phoneNumber;
    private String role;
    private Boolean isActive;

    private String studentNumber;
    private Integer academicLevel;
    private BigDecimal cumulativeGpa;
    private UUID departmentId;

    private List<GetEnrollmentResponseDto> enrollments;
}
