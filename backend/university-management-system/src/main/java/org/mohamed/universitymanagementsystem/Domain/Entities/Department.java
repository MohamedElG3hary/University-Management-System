package org.mohamed.universitymanagementsystem.Domain.Entities;

import jakarta.persistence.*;
import lombok.*;

import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "department")
@AllArgsConstructor
@NoArgsConstructor
@Setter
@Getter
@Builder
public class Department {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id",nullable = false ,updatable = false)
    private UUID id;


    @Column(name = "code",nullable = false ,updatable = false, unique = true)
    private String code;

    @Column(name = "name",nullable = false, unique = true )
    private String name;

    @Column(name = "is_active",nullable = false )
    private Boolean isActive;

    @OneToMany(mappedBy = "department"  )
    private List<Student>students;

    @OneToMany(mappedBy = "department"  )
    private List<Instructor>instructors;

    @OneToMany(mappedBy = "department"  )
    private List<Course>courses;



}
