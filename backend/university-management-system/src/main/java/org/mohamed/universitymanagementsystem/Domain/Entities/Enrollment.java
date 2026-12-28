package org.mohamed.universitymanagementsystem.Domain.Entities;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "enrollment", uniqueConstraints = @UniqueConstraint(name = "uk_student_course_semester", columnNames = {"student_id", "course_id", "semester_id"}))
@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class Enrollment {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id")
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id")
    private Student student;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "course_id")
    private Course course;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "semester_id")
    private Semester semester;


    @Column(name = "status")
    @Enumerated(EnumType.STRING)
    private EnrollmentStatus status;

    @Column(name = "numeric_grade")
    private BigDecimal numericGrade;

    @Column(name = "letter_grade")
    private String letterGrade;

    @Column(name = "grade_points")
    private BigDecimal gradePoints;

    @CreationTimestamp
    @Column(name = "enrolled_at", nullable = false)
    private LocalDateTime enrolledAt;


}
