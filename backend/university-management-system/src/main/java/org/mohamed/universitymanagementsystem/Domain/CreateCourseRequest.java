package org.mohamed.universitymanagementsystem.Domain;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.UUID;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class CreateCourseRequest {

    private String courseCode;
    private String title;
    private Integer creditHours;
    private Integer maxCapacity;
    private UUID departmentId;
    private UUID instructorId;
    private UUID prerequisiteCourseId; // optional
    private Boolean isActive = true;
    private List<CreateCourseScheduleRequest> schedules;
}
