package org.mohamed.universitymanagementsystem.Domain;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class CreateSemesterRequest {
    private String name;

    private LocalDate startDate;

    private  LocalDate endDate;

    private Boolean isActive;


}
