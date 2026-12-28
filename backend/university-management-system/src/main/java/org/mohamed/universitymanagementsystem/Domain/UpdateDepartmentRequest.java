package org.mohamed.universitymanagementsystem.Domain;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class UpdateDepartmentRequest {

    private String code;

    private String name;

    private Boolean isActive;






}
