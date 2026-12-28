package org.mohamed.universitymanagementsystem.Mappers;


import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;
import org.mohamed.universitymanagementsystem.Domain.CreateCourseRequest;
import org.mohamed.universitymanagementsystem.Domain.UpdateCourseRequest;
import org.mohamed.universitymanagementsystem.Domain.Entities.Course;
import org.mohamed.universitymanagementsystem.Domain.dtos.request.CreateCourseRequestDto;
import org.mohamed.universitymanagementsystem.Domain.dtos.request.UpdateCourseRequestDto;
import org.mohamed.universitymanagementsystem.Domain.dtos.response.GetCourseResponseDto;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface CourseMapper {


    /// DTO -> REQUEST


    CreateCourseRequest fromCreateCourseRequest(CreateCourseRequestDto createCourseRequestDto);

    UpdateCourseRequest fromUpdateCourseRequestDto(UpdateCourseRequestDto updateCourseRequestDto);

    /// ENTITY TO DTO

    @Mapping(target = "departmentId", source = "department.id")
    @Mapping(target = "departmentCode", source = "department.code")
    @Mapping(target = "departmentName", source = "department.name")
    @Mapping(target = "instructorId", source = "instructor.id")
    @Mapping(target = "instructorName", source = "instructor.fullName")
    @Mapping(target = "prerequisiteCourseId", source = "prerequisiteCourse.id")
    GetCourseResponseDto toCreateCourseResponseDto(Course course);



}
