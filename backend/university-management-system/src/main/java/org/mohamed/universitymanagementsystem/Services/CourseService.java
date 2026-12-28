package org.mohamed.universitymanagementsystem.Services;

import org.mohamed.universitymanagementsystem.Domain.CreateCourseRequest;
import org.mohamed.universitymanagementsystem.Domain.UpdateCourseRequest;
import org.mohamed.universitymanagementsystem.Domain.Entities.Course;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.UUID;

public interface CourseService {


    Course createCourse(CreateCourseRequest createCourseRequest);

    Course updateCourse(UUID courseId, UpdateCourseRequest updateCourseRequest);

    Course getCourseById(UUID courseId);

    void deleteCourse(UUID courseId);

    Page<Course> getAllCourses(Pageable pageable);

    Page<Course> getCoursesByInstructor(UUID instructorId, Pageable pageable);

    Page<Course> getCoursesByDepartment(UUID departmentId, Pageable pageable);

    Page<Course> getAvailableCoursesForStudent(UUID studentId, UUID semesterId, Pageable pageable);


}
