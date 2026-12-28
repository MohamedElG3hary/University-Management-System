package org.mohamed.universitymanagementsystem.Services.Impl;

import lombok.RequiredArgsConstructor;
import org.mohamed.universitymanagementsystem.Domain.Entities.Enrollment;
import org.mohamed.universitymanagementsystem.Domain.Entities.EnrollmentStatus;
import org.mohamed.universitymanagementsystem.Domain.Entities.Student;
import org.mohamed.universitymanagementsystem.Excepctions.UserNotFoundException;
import org.mohamed.universitymanagementsystem.Repositories.EnrollmentRepository;
import org.mohamed.universitymanagementsystem.Repositories.StudentRepository;
import org.mohamed.universitymanagementsystem.Services.EnrollmentService;
import org.mohamed.universitymanagementsystem.Services.StudentService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class StudentServiceImpl implements StudentService {

    private final StudentRepository studentRepository;

    private final EnrollmentRepository enrollmentRepository;

    @Override
    @Transactional(readOnly = true)
    public Student getStudentProfile(UUID studentId) {
        if (studentId == null) {
            throw new IllegalArgumentException("Student ID cannot be null.");
        }

        return studentRepository.findById(studentId).orElseThrow(
                () -> new UserNotFoundException(String.format("User with ID: %s does not exist", studentId))
        );
    }

    @Override
    @Transactional
    public BigDecimal recalculateAndUpdateCgpa(UUID studentId) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new UserNotFoundException("Student not found with ID: " + studentId));

        List<Enrollment> gradedEnrollments = enrollmentRepository
                .findByStudentIdAndGradePointsIsNotNullAndStatusNot(studentId, EnrollmentStatus.DROPPED);

        BigDecimal totalPoints = BigDecimal.ZERO;
        int totalCredits = 0;

        for (Enrollment enrollment : gradedEnrollments) {
            if (enrollment.getCourse() == null || enrollment.getCourse().getCreditHours() == null) {
                continue;
            }
            int credits = enrollment.getCourse().getCreditHours();
            totalPoints = totalPoints.add(enrollment.getGradePoints().multiply(BigDecimal.valueOf(credits)));
            totalCredits += credits;
        }

        BigDecimal cgpa = totalCredits == 0
                ? BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP)
                : totalPoints.divide(BigDecimal.valueOf(totalCredits), 2, RoundingMode.HALF_UP);

        student.setCumulativeGpa(cgpa);
        studentRepository.save(student);
        return cgpa;
    }

}
