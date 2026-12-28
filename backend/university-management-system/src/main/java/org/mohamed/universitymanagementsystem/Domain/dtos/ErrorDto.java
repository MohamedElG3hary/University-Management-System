package org.mohamed.universitymanagementsystem.Domain.dtos;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@JsonInclude(JsonInclude.Include.NON_NULL)
@AllArgsConstructor
@NoArgsConstructor
@Data
public class ErrorDto {

    private String message;
    private Map<String, String> fieldErrors;

    public ErrorDto(String message) {
        this.message = message;
    }
}
