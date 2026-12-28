package org.mohamed.universitymanagementsystem.Domain.dtos.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UpdateCourseRequestDto {

    @NotBlank(message = "Course code is required")
    @Size(min = 2, max = 20, message = "Course code must be between 2 and 20 characters")
    private String courseCode;

    @NotBlank(message = "Course title is required")
    @Size(min = 2, max = 100, message = "Course title must be between 2 and 100 characters")
    private String title;

    @NotNull(message = "Credit hours are required")
    @Min(value = 1, message = "Credit hours must be at least 1")
    @Max(value = 6, message = "Credit hours cannot exceed 6")
    private Integer creditHours;

    @NotNull(message = "Max capacity is required")
    @Min(value = 1, message = "Max capacity must be at least 1")
    @Max(value = 500, message = "Max capacity cannot exceed 500")
    private Integer maxCapacity;

    @NotNull(message = "Department ID is required")
    private UUID departmentId;

    private UUID instructorId;
    private UUID prerequisiteCourseId;

    @NotNull(message = "Active status is required")
    private Boolean isActive;

    @Valid
    private List<CreateCourseScheduleRequestDto> schedules;
}
