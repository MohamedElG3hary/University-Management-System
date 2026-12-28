package org.mohamed.universitymanagementsystem.Mappers;

import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mohamed.universitymanagementsystem.Domain.CreateSemesterRequest;
import org.mohamed.universitymanagementsystem.Domain.Entities.Semester;
import org.mohamed.universitymanagementsystem.Domain.UpdateSemesterActivationRequest;
import org.mohamed.universitymanagementsystem.Domain.UpdateSemesterRequest;
import org.mohamed.universitymanagementsystem.Domain.dtos.request.CreateSemesterRequestDto;
import org.mohamed.universitymanagementsystem.Domain.dtos.request.UpdateSemesterActivationRequestDto;
import org.mohamed.universitymanagementsystem.Domain.dtos.request.UpdateSemesterRequestDto;
import org.mohamed.universitymanagementsystem.Domain.dtos.response.GetSemesterResponseDto;

@Mapper(componentModel = "spring",unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface SemesterMapper {


    /// DTO TO REQUEST

    CreateSemesterRequest fromCreateSemesterRequestDto(CreateSemesterRequestDto createSemesterRequestDto);
    UpdateSemesterActivationRequest fromUpdateActivationSemesterRequestDto(UpdateSemesterActivationRequestDto updateSemesterActivationRequestDto);

    UpdateSemesterRequest fromUpdateSemesterRequestDto(UpdateSemesterRequestDto updateSemesterRequestDto);

    /// ENTITY TO DTO

    GetSemesterResponseDto toGetSemesterResponseDto(Semester semester);
}
