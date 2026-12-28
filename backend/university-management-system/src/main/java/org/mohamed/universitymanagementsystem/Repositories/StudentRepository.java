package org.mohamed.universitymanagementsystem.Repositories;

import org.mohamed.universitymanagementsystem.Domain.Entities.Student;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface StudentRepository extends JpaRepository<Student, UUID> {


    boolean existsByStudentNumber(String studentNumber);

    @Override
    @EntityGraph(attributePaths = {
            "department",
            "enrollments",
            "enrollments.course"
    })
    Optional<Student> findById(UUID id);



}
