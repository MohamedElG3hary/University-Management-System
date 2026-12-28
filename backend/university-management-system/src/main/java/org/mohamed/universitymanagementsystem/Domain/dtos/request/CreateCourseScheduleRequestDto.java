package org.mohamed.universitymanagementsystem.Domain.dtos.request;


import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalTime;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class CreateCourseScheduleRequestDto {

    @NotBlank(message = "Day of week is required")
    @Pattern(
            regexp = "(?i)^(SATURDAY|SUNDAY|MONDAY|TUESDAY|WEDNESDAY|THURSDAY)$",
            message = "Day of week must be a valid day (SATURDAY through THURSDAY)"
    )
    private String dayOfWeek;

    @NotNull(message = "Start time is required")
    private LocalTime startTime;

    @NotNull(message = "End time is required")
    private LocalTime endTime;

    @NotBlank(message = "Room is required")
    @Size(min = 2, max = 50, message = "Room must be between 2 and 50 characters")
    private String room;
}
