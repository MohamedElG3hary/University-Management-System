package org.mohamed.universitymanagementsystem.Domain.Entities;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "semester")
@AllArgsConstructor
@NoArgsConstructor
@Setter
@Getter
@Builder
public class Semester {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "name", unique = true,nullable = false)
    private String name;


    @Column(name = "start_date")
    private LocalDate startDate;

    @Column(name = "end_date")
    private  LocalDate endDate;

    @Column(name = "is_active")
    private Boolean isActive;
}
