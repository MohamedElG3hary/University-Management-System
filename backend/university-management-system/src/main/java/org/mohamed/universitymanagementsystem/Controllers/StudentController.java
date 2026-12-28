package org.mohamed.universitymanagementsystem.Controllers;


import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.mohamed.universitymanagementsystem.Domain.CreateEnrollmentRequest;
import org.mohamed.universitymanagementsystem.Domain.Entities.Course;
import org.mohamed.universitymanagementsystem.Domain.Entities.Enrollment;
import org.mohamed.universitymanagementsystem.Domain.Entities.Student;
import org.mohamed.universitymanagementsystem.Domain.dtos.request.CreateEnrollmentRequestDto;
import org.mohamed.universitymanagementsystem.Domain.dtos.response.GetCourseResponseDto;
import org.mohamed.universitymanagementsystem.Domain.dtos.response.GetEnrollmentResponseDto;
import org.mohamed.universitymanagementsystem.Domain.dtos.response.GetStudentResponseDto;
import org.mohamed.universitymanagementsystem.Mappers.CourseMapper;
import org.mohamed.universitymanagementsystem.Mappers.EnrollmentMapper;
import org.mohamed.universitymanagementsystem.Mappers.StudentMapper;
import org.mohamed.universitymanagementsystem.Services.CourseService;
import org.mohamed.universitymanagementsystem.Services.EnrollmentService;
import org.mohamed.universitymanagementsystem.Services.StudentService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping(path = "/api/v1/students")
@RequiredArgsConstructor
public class StudentController {


    private final StudentService studentService;
    private final StudentMapper studentMapper;
    private final EnrollmentService enrollmentService;
    private final EnrollmentMapper enrollmentMapper;
    private final CourseService courseService;

    private final CourseMapper courseMapper;



    @GetMapping("/{studentId}")
    public ResponseEntity<GetStudentResponseDto> getStudentProfile(
            @PathVariable UUID studentId
            ){


        Student searchedStudent = studentService.getStudentProfile(studentId);

        GetStudentResponseDto getStudentResponseDto =
                studentMapper.toCreateStudentResponseDto(searchedStudent);


        return new ResponseEntity<>(getStudentResponseDto, HttpStatus.OK);



    }

    @GetMapping("/{studentId}/available-courses")
    public ResponseEntity<Page<GetCourseResponseDto>> getAvailableCourses(
            @PathVariable UUID studentId,
            @RequestParam UUID semesterId,
            Pageable pageable
    ) {
        Page<Course> courses = courseService.getAvailableCoursesForStudent(studentId, semesterId, pageable);
        return ResponseEntity.ok(courses.map(courseMapper::toCreateCourseResponseDto));
    }



    @GetMapping("/{studentId}/enrollments")
    public ResponseEntity<Page<GetEnrollmentResponseDto>> getStudentEnrollments(
            @PathVariable UUID studentId , Pageable pageable
    ){
        Page<Enrollment> enrollments = enrollmentService.getEnrollmentsByStudent(studentId , pageable);

        Page<GetEnrollmentResponseDto>enrollmentResponseDtos =
                enrollments.map(enrollment->enrollmentMapper.toGetEnrollmentResponseDto(enrollment));


        return new ResponseEntity<>(enrollmentResponseDtos,HttpStatus.OK);

    }

    @PostMapping("/{studentId}/enrollments")
    public ResponseEntity<GetEnrollmentResponseDto> enrollCourse(
            @PathVariable UUID studentId ,
            @Valid @RequestBody CreateEnrollmentRequestDto createEnrollmentRequestDto
            ){

        CreateEnrollmentRequest createEnrollmentRequest =
                enrollmentMapper.fromCreateEnrollmentRequestDto(createEnrollmentRequestDto);

        Enrollment newEnrollment =
                enrollmentService.enrollStudent(studentId,createEnrollmentRequest);


        GetEnrollmentResponseDto getEnrollmentResponseDto =
                enrollmentMapper.toGetEnrollmentResponseDto(newEnrollment);


        return new ResponseEntity<>(getEnrollmentResponseDto , HttpStatus.CREATED);



    }

    @DeleteMapping("/{studentId}/enrollments/{enrollmentId}")
    public ResponseEntity<Void> dropCourse(
            @PathVariable UUID studentId ,
            @PathVariable UUID enrollmentId
    ){

        enrollmentService.dropEnrollment(studentId,enrollmentId);


        return ResponseEntity.noContent().build();

    }






}
