package org.mohamed.universitymanagementsystem.Controllers;


import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.mohamed.universitymanagementsystem.Domain.CreateCourseRequest;
import org.mohamed.universitymanagementsystem.Domain.UpdateCourseRequest;
import org.mohamed.universitymanagementsystem.Domain.Entities.Course;
import org.mohamed.universitymanagementsystem.Domain.dtos.request.CreateCourseRequestDto;
import org.mohamed.universitymanagementsystem.Domain.dtos.request.UpdateCourseRequestDto;
import org.mohamed.universitymanagementsystem.Domain.dtos.response.GetCourseResponseDto;
import org.mohamed.universitymanagementsystem.Mappers.CourseMapper;
import org.mohamed.universitymanagementsystem.Services.CourseService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping(path = "/api/v1/courses")
@RequiredArgsConstructor
public class CourseController {


    private final CourseService courseService;

    private final CourseMapper courseMapper;



    @PostMapping
    public ResponseEntity<GetCourseResponseDto> createCourse(
            @Valid @RequestBody CreateCourseRequestDto createCourseRequestDto
            ){


        CreateCourseRequest createCourseRequest = courseMapper.fromCreateCourseRequest(createCourseRequestDto);


        Course course = courseService.createCourse(createCourseRequest);


        GetCourseResponseDto getCourseResponseDto =
                courseMapper.toCreateCourseResponseDto(course);


        return new ResponseEntity<>(getCourseResponseDto, HttpStatus.CREATED);


    }




//    @GetMapping
//    public ResponseEntity<Page<GetCourseResponseDto>> getAllCourses(Pageable pageable){
//
//        Page<Course>courses = courseService.getAllCourses(pageable);
//        Page<GetCourseResponseDto> createCourseResponseDtos =
//                courses.map(
//                        courseMapper::toCreateCourseResponseDto
//                );
//
//        return new ResponseEntity<>(createCourseResponseDtos,HttpStatus.OK);
//
//    }

    @GetMapping
    public ResponseEntity<Page<GetCourseResponseDto>> getAllCourses(
            @RequestParam(required = false) UUID departmentId,
            Pageable pageable
    ) {
        Page<Course> courses = (departmentId != null)
                ? courseService.getCoursesByDepartment(departmentId, pageable)
                : courseService.getAllCourses(pageable);

        Page<GetCourseResponseDto> responseDtos = courses.map(courseMapper::toCreateCourseResponseDto);
        return new ResponseEntity<>(responseDtos, HttpStatus.OK);
    }


    @GetMapping("/{courseId}")
    public ResponseEntity<GetCourseResponseDto> getCourseId(
     @PathVariable UUID courseId

    ){

        Course course = courseService.getCourseById(courseId);
        GetCourseResponseDto getCourseResponseDto =
                courseMapper.toCreateCourseResponseDto(course);

        return new ResponseEntity<>(getCourseResponseDto,HttpStatus.OK);

    }

    @PutMapping("/{courseId}")
    public ResponseEntity<GetCourseResponseDto> updateCourse(
            @PathVariable UUID courseId,
            @Valid @RequestBody UpdateCourseRequestDto requestDto
    ) {
        UpdateCourseRequest updateRequest =
                courseMapper.fromUpdateCourseRequestDto(requestDto);
        Course updatedCourse = courseService.updateCourse(courseId, updateRequest);
        return ResponseEntity.ok(courseMapper.toCreateCourseResponseDto(updatedCourse));
    }

    @DeleteMapping("/{courseId}")
    public ResponseEntity<Void> deleteCourse(@PathVariable UUID courseId){

        courseService.deleteCourse(courseId);

        return ResponseEntity.noContent().build();
    }

}
