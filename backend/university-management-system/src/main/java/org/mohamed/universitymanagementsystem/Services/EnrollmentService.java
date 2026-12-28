package org.mohamed.universitymanagementsystem.Services;

import org.mohamed.universitymanagementsystem.Domain.CreateEnrollmentRequest;
import org.mohamed.universitymanagementsystem.Domain.Entities.Enrollment;
import org.mohamed.universitymanagementsystem.Domain.UpdateEnrollmentRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.UUID;

public interface EnrollmentService {

    Page<Enrollment> getEnrollmentsByStudent(UUID studentId , Pageable pageable);

    void dropEnrollment(UUID studentId , UUID enrollmentId);

    Page<Enrollment> getEnrollmentsByCourse(UUID instructorId , UUID courseId , Pageable pageable);

    Enrollment updateGrade(UUID InstructorId , UUID enrollmentId , UpdateEnrollmentRequest updateEnrollmentRequest);

    Enrollment enrollStudent(UUID studentId, CreateEnrollmentRequest createEnrollmentRequest);



}
