package org.mohamed.universitymanagementsystem.Domain;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.UUID;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class UpdateCourseRequest {

    private String courseCode;
    private String title;
    private Integer creditHours;
    private Integer maxCapacity;
    private UUID departmentId;
    private UUID instructorId;
    private UUID prerequisiteCourseId;
    private Boolean isActive;
    private List<UpdateCourseScheduleRequest> schedules;
}
