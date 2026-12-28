package org.mohamed.universitymanagementsystem.Domain.Entities;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalTime;
import java.util.UUID;

@Entity
@Table(name = "course_schedule")
@AllArgsConstructor
@NoArgsConstructor
@Setter
@Getter
@Builder
public class CourseSchedule {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id",nullable = false ,updatable = false)
    private UUID id;

    @Column(name = "day_of_week",nullable = false )
    @Enumerated(EnumType.STRING)
    private DayOfWeekEnum dayOfWeek;

    @Column(name = "start_time",nullable = false )
    private LocalTime startTime;

    @Column(name = "end_time",nullable = false )
    private LocalTime endTime;

    @Column(name = "room",nullable = false )
    private String room;

    @ManyToOne
    @JoinColumn(name = "course_id" ,nullable = false ,updatable = false)
    private Course course;



}
