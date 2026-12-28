package org.mohamed.universitymanagementsystem.Repositories;

import jakarta.persistence.LockModeType;
import org.mohamed.universitymanagementsystem.Domain.Entities.Course;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CourseRepository extends JpaRepository<Course, UUID> {


    boolean existsByCourseCode(String courseCode);

    boolean existsByCourseCodeAndIdNot(String courseCode, UUID courseId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT c FROM Course c WHERE c.id = :courseId")
    @EntityGraph(attributePaths = {"schedules", "instructor", "department"})
    Optional<Course> findByIdWithLock(@Param("courseId") UUID courseId);

    @Override
    @EntityGraph(attributePaths = {"schedules", "instructor", "department"})
    Optional<Course> findById(UUID courseId);

    @Override
    @EntityGraph(attributePaths = {"schedules", "instructor", "department"})
    Page<Course> findAll(Pageable pageable);

    @EntityGraph(attributePaths = {"schedules", "instructor", "department"})
    Page<Course> findByInstructorId(UUID instructorId, Pageable pageable);

    @EntityGraph(attributePaths = {"schedules", "department", "instructor"})
    Page<Course> findByDepartmentIdAndIsActiveTrue(UUID departmentId, Pageable pageable);

    @EntityGraph(attributePaths = {"schedules", "department", "instructor", "prerequisiteCourse"})
    @Query("""
    SELECT c FROM Course c
    WHERE c.department.id = :departmentId
      AND c.isActive = true
      AND (
          c.prerequisiteCourse IS NULL
          OR EXISTS (
              SELECT e FROM Enrollment e
              WHERE e.student.id = :studentId
                AND e.course.id = c.prerequisiteCourse.id
                AND e.numericGrade >= :passingGrade
                AND e.semester.id <> :semesterId
          )
      )
      AND NOT EXISTS (
          SELECT e2 FROM Enrollment e2
          WHERE e2.student.id = :studentId
            AND e2.course.id = c.id
            AND e2.numericGrade >= :passingGrade
      )
""")
    Page<Course> findAvailableCoursesForStudent(
            @Param("studentId") UUID studentId,
            @Param("departmentId") UUID departmentId,
            @Param("semesterId") UUID semesterId,
            @Param("passingGrade") BigDecimal passingGrade,
            Pageable pageable
    );


}
