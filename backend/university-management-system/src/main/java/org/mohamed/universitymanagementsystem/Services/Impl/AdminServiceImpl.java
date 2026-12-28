package org.mohamed.universitymanagementsystem.Services.Impl;

import lombok.RequiredArgsConstructor;
import org.mohamed.universitymanagementsystem.Domain.CreateInstructorRequest;
import org.mohamed.universitymanagementsystem.Domain.CreateStudentRequest;
import org.mohamed.universitymanagementsystem.Domain.Entities.*;
import org.mohamed.universitymanagementsystem.Excepctions.BusinessRuleException;
import org.mohamed.universitymanagementsystem.Excepctions.DepartmentNotFoundException;
import org.mohamed.universitymanagementsystem.Excepctions.DuplicateResourceException;
import org.mohamed.universitymanagementsystem.Excepctions.UserNotFoundException;
import org.mohamed.universitymanagementsystem.Repositories.DepartmentRepository;
import org.mohamed.universitymanagementsystem.Repositories.InstructorRepository;
import org.mohamed.universitymanagementsystem.Repositories.StudentRepository;
import org.mohamed.universitymanagementsystem.Repositories.UserRepository;
import org.mohamed.universitymanagementsystem.Services.AdminService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AdminServiceImpl implements AdminService {

    private final StudentRepository studentRepository;
    private final InstructorRepository instructorRepository;
    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public Student createStudent(CreateStudentRequest request) {
        if (request == null) {
            throw new IllegalArgumentException("Create student request cannot be null.");
        }

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("Email already exists: " + request.getEmail());
        }

        if (studentRepository.existsByStudentNumber(request.getStudentNumber())) {
            throw new DuplicateResourceException("Student number already exists: " + request.getStudentNumber());
        }

        Department department = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new DepartmentNotFoundException(
                        "Department not found with ID: " + request.getDepartmentId()));

        if (!Boolean.TRUE.equals(department.getIsActive())) {
            throw new BusinessRuleException("Cannot assign student to an inactive department.");
        }

        Student student = new Student();
        student.setFullName(request.getFullName());
        student.setEmail(request.getEmail());
        student.setPhoneNumber(request.getPhoneNumber());
        student.setHashPassword(passwordEncoder.encode(request.getPassword()));
        student.setRole(Role.STUDENT);

        student.setStudentNumber(request.getStudentNumber());
        student.setAcademicLevel(request.getAcademicLevel());
        student.setDepartment(department);
        student.setCumulativeGpa(BigDecimal.ZERO);
        student.setIsActive(request.getIsActive() != null ? request.getIsActive() : true);

        return studentRepository.save(student);
    }

    @Override
    @Transactional
    public Instructor createInstructor(CreateInstructorRequest request) {
        if (request == null) {
            throw new IllegalArgumentException("Create instructor request cannot be null.");
        }

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("Email already exists: " + request.getEmail());
        }

        if (instructorRepository.existsByEmployeeNumber(request.getEmployeeNumber())) {
            throw new DuplicateResourceException("Employee number already exists: " + request.getEmployeeNumber());
        }

        Department department = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new DepartmentNotFoundException(
                        "Department not found with ID: " + request.getDepartmentId()));

        if (!Boolean.TRUE.equals(department.getIsActive())) {
            throw new BusinessRuleException("Cannot assign instructor to an inactive department.");
        }

        Instructor instructor = new Instructor();
        instructor.setFullName(request.getFullName());
        instructor.setEmail(request.getEmail());
        instructor.setPhoneNumber(request.getPhoneNumber());
        instructor.setHashPassword(passwordEncoder.encode(request.getPassword()));
        instructor.setRole(Role.INSTRUCTOR);

        instructor.setEmployeeNumber(request.getEmployeeNumber());
        instructor.setAcademicTitle(request.getAcademicTitle());
        instructor.setDepartment(department);
        instructor.setIsActive(request.getIsActive() != null ? request.getIsActive() : true);

        return instructorRepository.save(instructor);
    }

    @Override
    @Transactional
    public Users updateUserStatus(UUID id, boolean status) {
        if (id == null) {
            throw new IllegalArgumentException("User ID cannot be null.");
        }

        Users existingUser = userRepository.findById(id)
                .orElseThrow(() -> new UserNotFoundException(String.format("User with ID: %s does not exist", id)));

        existingUser.setIsActive(status);

        return userRepository.save(existingUser);
    }
}
