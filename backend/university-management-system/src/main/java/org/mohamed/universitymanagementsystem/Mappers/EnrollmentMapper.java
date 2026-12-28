package org.mohamed.universitymanagementsystem.Mappers;

import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mohamed.universitymanagementsystem.Domain.CreateEnrollmentRequest;
import org.mohamed.universitymanagementsystem.Domain.Entities.Enrollment;
import org.mohamed.universitymanagementsystem.Domain.UpdateEnrollmentRequest;
import org.mohamed.universitymanagementsystem.Domain.dtos.request.CreateEnrollmentRequestDto;
import org.mohamed.universitymanagementsystem.Domain.dtos.request.UpdateEnrollmentRequestDto;
import org.mohamed.universitymanagementsystem.Domain.dtos.response.GetEnrollmentResponseDto;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface EnrollmentMapper {

    // DTO -> REQUEST
    CreateEnrollmentRequest fromCreateEnrollmentRequestDto(CreateEnrollmentRequestDto createEnrollmentRequestDto);

    UpdateEnrollmentRequest fromUpdateEnrollmentRequestDto(UpdateEnrollmentRequestDto updateEnrollmentRequestDto);

    // ENTITY -> DTO
    GetEnrollmentResponseDto toGetEnrollmentResponseDto(Enrollment enrollment);
}
