package org.mohamed.universitymanagementsystem.Domain.Entities;

import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

import java.util.List;

@Entity
@PrimaryKeyJoinColumn(name = "user_id")
@Table(name = "instructor")
@AllArgsConstructor
@NoArgsConstructor
@Setter
@Getter
@SuperBuilder
public class Instructor  extends Users{


    @Column(name = "employee_number",nullable = false,unique = true )
    private String employeeNumber;

    @Column(name = "academic_title",nullable = false )
    private String academicTitle;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "department_id",nullable = false ,updatable = false)
    private Department department;

    @OneToMany(mappedBy = "instructor"   )
    private List<Course> assignedCourse;

}
