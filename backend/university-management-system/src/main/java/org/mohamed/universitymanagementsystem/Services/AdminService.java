package org.mohamed.universitymanagementsystem.Services;


import org.mohamed.universitymanagementsystem.Domain.CreateInstructorRequest;
import org.mohamed.universitymanagementsystem.Domain.CreateStudentRequest;
import org.mohamed.universitymanagementsystem.Domain.Entities.Instructor;
import org.mohamed.universitymanagementsystem.Domain.Entities.Student;
import org.mohamed.universitymanagementsystem.Domain.Entities.Users;

import java.util.UUID;

public interface AdminService {


    Student createStudent(CreateStudentRequest createStudentRequest);


    Instructor createInstructor(CreateInstructorRequest createInstructorRequest);

    Users updateUserStatus(UUID id , boolean status);


}
