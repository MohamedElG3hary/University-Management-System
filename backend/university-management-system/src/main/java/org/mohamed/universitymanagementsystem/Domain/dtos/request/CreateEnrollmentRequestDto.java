package org.mohamed.universitymanagementsystem.Domain.dtos.request;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreateEnrollmentRequestDto {

    @NotNull(message = "Course ID is required")
    private UUID courseId;

    @NotNull(message = "Semester ID is required")
    private UUID semesterId;
}
