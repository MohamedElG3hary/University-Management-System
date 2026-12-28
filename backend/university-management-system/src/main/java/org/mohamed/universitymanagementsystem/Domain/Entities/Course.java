package org.mohamed.universitymanagementsystem.Domain.Entities;

import jakarta.persistence.*;
import lombok.*;

import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "course")
@AllArgsConstructor
@NoArgsConstructor
@Setter
@Getter
@Builder
public class Course {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id" ,nullable = false ,updatable = false)
    private UUID id;


    @Column(name = "course_code",nullable = false, unique = true)
    private String courseCode;

    @Column(name = "title",nullable = false )
    private String title;

    @Column(name = "credit_hours",nullable = false )
    private Integer creditHours;

    @Column(name = "max_capacity",nullable = false )
    private Integer maxCapacity;

    @Column(name = "is_active",nullable = false )
    private Boolean isActive;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "department_id",nullable = false)
    private Department department;

    @ManyToOne
    @JoinColumn(name = "instructor_id" )
    private Instructor instructor;

    @ManyToOne
    @JoinColumn(name = "prerequisite_course_id")
    private Course prerequisiteCourse;

    @OneToMany(mappedBy = "course", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<CourseSchedule>schedules;

    @OneToMany(mappedBy = "course"  )
    private List<Enrollment> enrollments;


}
