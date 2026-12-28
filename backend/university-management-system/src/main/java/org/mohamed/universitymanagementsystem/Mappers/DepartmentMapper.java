package org.mohamed.universitymanagementsystem.Mappers;

import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mohamed.universitymanagementsystem.Domain.CreateDepartmentRequest;
import org.mohamed.universitymanagementsystem.Domain.Entities.Department;
import org.mohamed.universitymanagementsystem.Domain.UpdateDepartmentRequest;
import org.mohamed.universitymanagementsystem.Domain.dtos.request.CreateDepartmentRequestDto;
import org.mohamed.universitymanagementsystem.Domain.dtos.request.UpdateDepartmentRequestDto;
import org.mohamed.universitymanagementsystem.Domain.dtos.response.GetDepartmentResponseDto;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface DepartmentMapper {


    /// DTO TO REQUEST

    CreateDepartmentRequest fromCreateDepartmentRequest(CreateDepartmentRequestDto createDepartmentRequestDto);

    UpdateDepartmentRequest fromUpdateDepartmentRequestDto(UpdateDepartmentRequestDto updateDepartmentRequestDto);


    /// ENTITY TO DTO

    GetDepartmentResponseDto toGetDepartmentResponseDto(Department department);




}
