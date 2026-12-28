package org.mohamed.universitymanagementsystem.Domain;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class CreateDepartmentRequest {

    private String code;

    private String name;

    private Boolean isActive;

    private List<CreateStudentRequest> students;

    private List<CreateInstructorRequest> instructors;

    private List<CreateCourseRequest>courses;
}
