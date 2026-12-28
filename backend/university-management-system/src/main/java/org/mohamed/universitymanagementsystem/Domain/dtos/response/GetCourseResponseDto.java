package org.mohamed.universitymanagementsystem.Domain.dtos.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.UUID;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class GetCourseResponseDto {

    private UUID id;
    private String courseCode;
    private String title;
    private Integer creditHours;
    private Integer maxCapacity;
    private Boolean isActive;
    private UUID departmentId;
    private String departmentCode;
    private String departmentName;
    private UUID instructorId;
    private String instructorName;
    private UUID prerequisiteCourseId;
    private List<GetCourseScheduleResponseDto> schedules;
}
