package org.mohamed.universitymanagementsystem.Repositories;

import org.mohamed.universitymanagementsystem.Domain.Entities.Enrollment;
import org.mohamed.universitymanagementsystem.Domain.Entities.EnrollmentStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface EnrollmentRepository extends JpaRepository<Enrollment, UUID> {

    Page<Enrollment> findByStudentId(UUID studentId, Pageable pageable);

    Optional<Enrollment> findByIdAndStudentId(UUID id, UUID studentId);

    void deleteByStudentIdAndId(UUID studentId, UUID enrollmentId);

    Page<Enrollment> findByCourseId(UUID courseId, Pageable pageable);

    boolean existsByStudentIdAndCourseIdAndSemesterId(UUID studentId, UUID courseId, UUID semesterId);

    Optional<Enrollment> findByStudentIdAndCourseIdAndSemesterId(UUID studentId, UUID courseId, UUID semesterId);

    int countByCourseIdAndSemesterIdAndStatus(UUID courseId, UUID semesterId, EnrollmentStatus status);

    @Query("""
            SELECT COUNT(e) > 0 FROM Enrollment e
            WHERE e.student.id = :studentId
              AND e.course.id = :courseId
              AND e.status = org.mohamed.universitymanagementsystem.Domain.Entities.EnrollmentStatus.COMPLETED
              AND e.numericGrade >= :minGrade
            """)
    boolean hasStudentPassedCourse(
            @Param("studentId") UUID studentId,
            @Param("courseId") UUID courseId,
            @Param("minGrade") BigDecimal minGrade
    );

    @Query("""
            SELECT COUNT(e) > 0 FROM Enrollment e
            WHERE e.student.id = :studentId
              AND e.course.id = :courseId
              AND e.semester.id <> :currentSemesterId
              AND e.status = org.mohamed.universitymanagementsystem.Domain.Entities.EnrollmentStatus.COMPLETED
              AND e.numericGrade >= :minGrade
            """)
    boolean hasStudentPassedCourseInPriorSemester(
            @Param("studentId") UUID studentId,
            @Param("courseId") UUID courseId,
            @Param("currentSemesterId") UUID currentSemesterId,
            @Param("minGrade") BigDecimal minGrade
    );

    @Query("""
            SELECT DISTINCT e FROM Enrollment e
            JOIN FETCH e.course c
            LEFT JOIN FETCH c.schedules
            WHERE e.student.id = :studentId
              AND e.semester.id = :semesterId
              AND e.status = org.mohamed.universitymanagementsystem.Domain.Entities.EnrollmentStatus.ENROLLED
            """)
    List<Enrollment> findActiveEnrollmentsWithCourseAndSchedules(
            @Param("studentId") UUID studentId,
            @Param("semesterId") UUID semesterId
    );

    @EntityGraph(attributePaths = {"course"})
    List<Enrollment> findByStudentIdAndGradePointsIsNotNullAndStatusNot(
            UUID studentId,
            EnrollmentStatus status
    );

}
