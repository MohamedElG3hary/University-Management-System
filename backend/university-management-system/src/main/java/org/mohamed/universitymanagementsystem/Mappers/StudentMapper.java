package org.mohamed.universitymanagementsystem.Mappers;


import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;
import org.mohamed.universitymanagementsystem.Domain.CreateStudentRequest;
import org.mohamed.universitymanagementsystem.Domain.Entities.Student;
import org.mohamed.universitymanagementsystem.Domain.dtos.request.CreateStudentRequestDto;
import org.mohamed.universitymanagementsystem.Domain.dtos.response.GetStudentResponseDto;

@Mapper(componentModel = "spring",unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface StudentMapper {

    /// FROM REQUEST DTO TO REQUEST

    CreateStudentRequest fromCreateStudentRequestDto(CreateStudentRequestDto createStudentRequestDto);

    /// ENTITY TO DTO


    @Mapping(target = "departmentId", source = "department.id")
    GetStudentResponseDto toCreateStudentResponseDto(Student student);
}
