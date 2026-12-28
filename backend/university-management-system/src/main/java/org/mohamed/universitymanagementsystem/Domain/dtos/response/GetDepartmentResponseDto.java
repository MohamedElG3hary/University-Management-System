package org.mohamed.universitymanagementsystem.Domain.dtos.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class GetDepartmentResponseDto {
    private UUID id;

    private String code;

    private Boolean isActive;



}
