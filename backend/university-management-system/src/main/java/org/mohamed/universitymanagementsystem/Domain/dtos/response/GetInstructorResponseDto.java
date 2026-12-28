package org.mohamed.universitymanagementsystem.Domain.dtos.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.UUID;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class GetInstructorResponseDto {

    private UUID id;
    private String fullName;
    private String email;
    private String phoneNumber;
    private String role;
    private Boolean isActive;

    private String employeeNumber;
    private String academicTitle;

    private List<GetCourseResponseDto> assignedCourse;
}
