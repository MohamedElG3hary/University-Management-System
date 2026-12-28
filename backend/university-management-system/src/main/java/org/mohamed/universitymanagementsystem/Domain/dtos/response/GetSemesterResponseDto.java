package org.mohamed.universitymanagementsystem.Domain.dtos.response;


import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.UUID;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class GetSemesterResponseDto {
    private UUID id;

    private String name;


    private LocalDate startDate;

    private  LocalDate endDate;

    private Boolean isActive;

}
