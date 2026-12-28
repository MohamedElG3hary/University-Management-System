package org.mohamed.universitymanagementsystem.Domain;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalTime;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class UpdateCourseScheduleRequest {

    private String dayOfWeek;
    private LocalTime startTime;
    private LocalTime endTime;
    private String room;
}
