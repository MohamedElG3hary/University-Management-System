package org.mohamed.universitymanagementsystem.Mappers;

import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mohamed.universitymanagementsystem.Domain.CreateInstructorRequest;
import org.mohamed.universitymanagementsystem.Domain.Entities.Instructor;
import org.mohamed.universitymanagementsystem.Domain.dtos.request.CreateInstructorRequestDto;
import org.mohamed.universitymanagementsystem.Domain.dtos.response.GetInstructorResponseDto;


@Mapper(componentModel = "spring",unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface InstructorMapper {

    /// FROM REQUEST DTO TO REQUEST

    CreateInstructorRequest fromCreateInstructorRequestDto(CreateInstructorRequestDto createInstructorRequestDto);



    ///  FROM ENTITY TO RESPONSE

    GetInstructorResponseDto toCreateInstructorResponseDto(Instructor instructor);


}
