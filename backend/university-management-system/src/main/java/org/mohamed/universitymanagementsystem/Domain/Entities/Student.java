package org.mohamed.universitymanagementsystem.Domain.Entities;


import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;
import java.math.BigDecimal;
import java.util.List;

@Entity
@PrimaryKeyJoinColumn(name = "user_id")
@Table(name = "student")
@AllArgsConstructor
@NoArgsConstructor
@Setter
@Getter
@SuperBuilder
public class Student  extends Users{

    @Column(name = "student_number",nullable = false,unique = true)
    private String studentNumber;

    @Column(name = "academic_level")
    private Integer academicLevel;

    @Column(name = "cumulative_gpa")
    private BigDecimal cumulativeGpa;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "department_id")
    private Department department;

    @OneToMany(mappedBy = "student" )
    private List<Enrollment> enrollments;

}
