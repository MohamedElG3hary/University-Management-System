package org.mohamed.universitymanagementsystem.Controllers;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.mohamed.universitymanagementsystem.Domain.Entities.Course;
import org.mohamed.universitymanagementsystem.Domain.Entities.Enrollment;
import org.mohamed.universitymanagementsystem.Domain.UpdateEnrollmentRequest;
import org.mohamed.universitymanagementsystem.Domain.dtos.request.UpdateEnrollmentRequestDto;
import org.mohamed.universitymanagementsystem.Domain.dtos.response.GetCourseResponseDto;
import org.mohamed.universitymanagementsystem.Domain.dtos.response.GetEnrollmentResponseDto;
import org.mohamed.universitymanagementsystem.Mappers.CourseMapper;
import org.mohamed.universitymanagementsystem.Mappers.EnrollmentMapper;
import org.mohamed.universitymanagementsystem.Services.CourseService;
import org.mohamed.universitymanagementsystem.Services.EnrollmentService;
import org.mohamed.universitymanagementsystem.Services.InstructorService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping(path = "/api/v1/instructors")
@RequiredArgsConstructor
public class InstructorController {

    private final InstructorService instructorService;
    private final CourseService courseService;
    private final EnrollmentService enrollmentService;
    private final CourseMapper courseMapper;
    private final EnrollmentMapper enrollmentMapper;

    @GetMapping("/{instructorId}/courses")
    public ResponseEntity<Page<GetCourseResponseDto>> getAssignedCourses(
            @PathVariable UUID instructorId,
            Pageable pageable
    ) {
        Page<Course> courses = courseService.getCoursesByInstructor(instructorId, pageable);
        return ResponseEntity.ok(courses.map(courseMapper::toCreateCourseResponseDto));
    }

    @GetMapping("/{instructorId}/courses/{courseId}/enrollments")
    public ResponseEntity<Page<GetEnrollmentResponseDto>> getCourseEnrollments(
            @PathVariable UUID instructorId,
            @PathVariable UUID courseId,
            Pageable pageable
    ) {
        Page<Enrollment> enrollments = enrollmentService.getEnrollmentsByCourse(instructorId, courseId, pageable);
        return ResponseEntity.ok(enrollments.map(enrollmentMapper::toGetEnrollmentResponseDto));
    }

    @PatchMapping("/{instructorId}/enrollments/{enrollmentId}/grade")
    public ResponseEntity<GetEnrollmentResponseDto> updateGrade(
            @PathVariable UUID instructorId,
            @PathVariable UUID enrollmentId,
            @Valid @RequestBody UpdateEnrollmentRequestDto requestDto
    ) {
        UpdateEnrollmentRequest updateRequest = enrollmentMapper.fromUpdateEnrollmentRequestDto(requestDto);

        Enrollment updatedEnrollment = enrollmentService.updateGrade(instructorId, enrollmentId, updateRequest);

        GetEnrollmentResponseDto responseDto = enrollmentMapper.toGetEnrollmentResponseDto(updatedEnrollment);

        return ResponseEntity.ok(responseDto);
    }

}
