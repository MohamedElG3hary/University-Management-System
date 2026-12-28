package org.mohamed.universitymanagementsystem.Services.Impl;

import lombok.RequiredArgsConstructor;
import org.mohamed.universitymanagementsystem.Domain.CreateCourseRequest;
import org.mohamed.universitymanagementsystem.Domain.CreateCourseScheduleRequest;
import org.mohamed.universitymanagementsystem.Domain.UpdateCourseRequest;
import org.mohamed.universitymanagementsystem.Domain.Entities.*;
import org.mohamed.universitymanagementsystem.Domain.UpdateCourseScheduleRequest;
import org.mohamed.universitymanagementsystem.Excepctions.BusinessRuleException;
import org.mohamed.universitymanagementsystem.Excepctions.CourseNotFoundException;
import org.mohamed.universitymanagementsystem.Excepctions.DepartmentNotFoundException;
import org.mohamed.universitymanagementsystem.Excepctions.DuplicateResourceException;
import org.mohamed.universitymanagementsystem.Repositories.CourseRepository;
import org.mohamed.universitymanagementsystem.Repositories.DepartmentRepository;
import org.mohamed.universitymanagementsystem.Services.CourseService;
import org.mohamed.universitymanagementsystem.Services.InstructorService;
import org.mohamed.universitymanagementsystem.Services.StudentService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;


@Service
@RequiredArgsConstructor
public class CourseServiceImpl implements CourseService {

    private final CourseRepository courseRepository;
    private final InstructorService instructorService;
    private final StudentService studentService;

    private final DepartmentRepository departmentRepository;

    @Override
    @Transactional
    public Course createCourse(CreateCourseRequest request) {
        if (request == null) {
            throw new IllegalArgumentException("Create course request cannot be null.");
        }

        if (courseRepository.existsByCourseCode(request.getCourseCode())) {
            throw new DuplicateResourceException("Course already exists with code: " + request.getCourseCode());
        }

        Department department = getActiveDepartment(request.getDepartmentId());
        Instructor instructor = getActiveInstructorOrNull(request.getInstructorId());
        Course prerequisite = getPrerequisiteOrNull(request.getPrerequisiteCourseId(), null);

        Course course = new Course();
        course.setCourseCode(request.getCourseCode());
        course.setTitle(request.getTitle());
        course.setCreditHours(request.getCreditHours());
        course.setMaxCapacity(request.getMaxCapacity());
        course.setIsActive(request.getIsActive() != null ? request.getIsActive() : true);
        course.setDepartment(department);
        course.setInstructor(instructor);
        course.setPrerequisiteCourse(prerequisite);

        if (request.getSchedules() != null && !request.getSchedules().isEmpty()) {
            List<CourseSchedule> schedules = request.getSchedules().stream()
                    .map(sch -> buildCourseSchedule(
                            sch.getDayOfWeek(),
                            sch.getStartTime(),
                            sch.getEndTime(),
                            sch.getRoom(),
                            course
                    ))
                    .toList();
            course.setSchedules(schedules);
        }

        return courseRepository.save(course);
    }

    @Override
    @Transactional
    public Course updateCourse(UUID courseId, UpdateCourseRequest request) {
        if (courseId == null) {
            throw new IllegalArgumentException("Course ID cannot be null.");
        }
        if (request == null) {
            throw new IllegalArgumentException("Update course request cannot be null.");
        }
        if (courseRepository.existsByCourseCodeAndIdNot(request.getCourseCode(), courseId)) {
            throw new DuplicateResourceException("Course already exists with code: " + request.getCourseCode());
        }

        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new CourseNotFoundException("Course not found with ID: " + courseId));

        Department department = getActiveDepartment(request.getDepartmentId());
        Instructor instructor = getActiveInstructorOrNull(request.getInstructorId());
        Course prerequisite = getPrerequisiteOrNull(request.getPrerequisiteCourseId(), courseId);

        course.setCourseCode(request.getCourseCode());
        course.setTitle(request.getTitle());
        course.setCreditHours(request.getCreditHours());
        course.setMaxCapacity(request.getMaxCapacity());
        course.setDepartment(department);
        course.setInstructor(instructor);
        course.setPrerequisiteCourse(prerequisite);
        course.setIsActive(request.getIsActive());

        if (request.getSchedules() != null) {
            if (course.getSchedules() == null) {
                course.setSchedules(new java.util.ArrayList<>());
            } else {
                course.getSchedules().clear();
            }
            List<CourseSchedule> updatedSchedules = request.getSchedules().stream()
                    .map(sch -> buildCourseSchedule(
                            sch.getDayOfWeek(),
                            sch.getStartTime(),
                            sch.getEndTime(),
                            sch.getRoom(),
                            course
                    ))
                    .toList();
            course.getSchedules().addAll(updatedSchedules);
        }

        return courseRepository.save(course);
    }

// --- Private Helpers ---

    private Department getActiveDepartment(UUID departmentId) {
        Department department = departmentRepository.findById(departmentId)
                .orElseThrow(() -> new DepartmentNotFoundException("Department not found with ID: " + departmentId));
        if (!Boolean.TRUE.equals(department.getIsActive())) {
            throw new BusinessRuleException("Cannot assign course to an inactive department.");
        }
        return department;
    }

    private Instructor getActiveInstructorOrNull(UUID instructorId) {
        if (instructorId == null) {
            return null;
        }
        Instructor instructor = instructorService.getInstructorById(instructorId);
        if (!Boolean.TRUE.equals(instructor.getIsActive())) {
            throw new BusinessRuleException("Cannot assign course to an inactive instructor.");
        }
        return instructor;
    }

    private Course getPrerequisiteOrNull(UUID prerequisiteCourseId, UUID currentCourseId) {
        if (prerequisiteCourseId == null) {
            return null;
        }
        Course prerequisite = courseRepository.findById(prerequisiteCourseId)
                .orElseThrow(() -> new CourseNotFoundException(
                        "Prerequisite course not found with ID: " + prerequisiteCourseId));
        if (currentCourseId != null && currentCourseId.equals(prerequisite.getId())) {
            throw new BusinessRuleException("A course cannot be its own prerequisite.");
        }
        return prerequisite;
    }

    private CourseSchedule buildCourseSchedule(
            String dayOfWeek,
            LocalTime startTime,
            LocalTime endTime,
            String room,
            Course course
    ) {
        if (startTime == null || endTime == null || !startTime.isBefore(endTime)) {
            throw new IllegalArgumentException("Schedule start time must be before end time.");
        }
        CourseSchedule schedule = new CourseSchedule();
        schedule.setDayOfWeek(DayOfWeekEnum.valueOf(dayOfWeek.toUpperCase()));
        schedule.setStartTime(startTime);
        schedule.setEndTime(endTime);
        schedule.setRoom(room);
        schedule.setCourse(course);
        return schedule;
    }


    @Override
    @Transactional(readOnly = true)
    public Course getCourseById(UUID courseId) {
        if (courseId == null) {
            throw new IllegalArgumentException("Course ID cannot be null.");
        }

        return courseRepository.findById(courseId)
                .orElseThrow(() -> new CourseNotFoundException(String.format("Course not found with ID: %s", courseId)));
    }


    @Override
    @Transactional(readOnly = true)
    public Page<Course> getAllCourses(Pageable pageable) {
        return courseRepository.findAll(pageable);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<Course> getCoursesByInstructor(UUID instructorId, Pageable pageable) {
        if (instructorId == null) {
            throw new IllegalArgumentException("Instructor ID cannot be null.");
        }

        // 1. Check Instructor exists via InstructorService
        instructorService.getInstructorById(instructorId);

        // 2. Fetch courses assigned to this instructor
        return courseRepository.findByInstructorId(instructorId, pageable);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<Course> getCoursesByDepartment(UUID departmentId, Pageable pageable) {
        if (departmentId == null) {
            throw new IllegalArgumentException("Department ID cannot be null.");
        }
        return courseRepository.findByDepartmentIdAndIsActiveTrue(departmentId, pageable);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<Course> getAvailableCoursesForStudent(UUID studentId, UUID semesterId, Pageable pageable) {
        if (studentId == null || semesterId == null) {
            throw new IllegalArgumentException("Student ID and Semester ID are required.");
        }
        Student student = studentService.getStudentProfile(studentId);
        if (student.getDepartment() == null) {
            throw new BusinessRuleException("Student does not have a department assigned.");
        }

        return courseRepository.findAvailableCoursesForStudent(
                studentId,
                student.getDepartment().getId(),
                semesterId,
                new BigDecimal(50.0),
                pageable
        );
    }



    @Override
    @Transactional
    public void deleteCourse(UUID courseId) {
        if (courseId == null) {
            throw new IllegalArgumentException("Course ID cannot be null.");
        }

        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new CourseNotFoundException(
                        "Course not found with ID: " + courseId));

        course.setIsActive(false);
        courseRepository.save(course);
    }

}
