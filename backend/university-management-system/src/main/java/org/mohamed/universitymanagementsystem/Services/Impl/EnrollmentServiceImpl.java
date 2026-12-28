package org.mohamed.universitymanagementsystem.Services.Impl;

import lombok.RequiredArgsConstructor;
import org.mohamed.universitymanagementsystem.Domain.CreateEnrollmentRequest;
import org.mohamed.universitymanagementsystem.Domain.Entities.*;
import org.mohamed.universitymanagementsystem.Domain.UpdateEnrollmentRequest;
import org.mohamed.universitymanagementsystem.Excepctions.BusinessRuleException;
import org.mohamed.universitymanagementsystem.Excepctions.CourseNotFoundException;
import org.mohamed.universitymanagementsystem.Excepctions.DuplicateResourceException;
import org.mohamed.universitymanagementsystem.Excepctions.EnrollmentNotFoundException;
import org.mohamed.universitymanagementsystem.Excepctions.ForbiddenException;
import org.mohamed.universitymanagementsystem.Excepctions.SemesterNotFoundException;
import org.mohamed.universitymanagementsystem.Repositories.CourseRepository;
import org.mohamed.universitymanagementsystem.Repositories.EnrollmentRepository;
import org.mohamed.universitymanagementsystem.Repositories.SemesterRepository;
import org.mohamed.universitymanagementsystem.Services.CourseService;
import org.mohamed.universitymanagementsystem.Services.EnrollmentService;
import org.mohamed.universitymanagementsystem.Services.InstructorService;
import org.mohamed.universitymanagementsystem.Services.StudentService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.mohamed.universitymanagementsystem.Utils.CalculateGPA.calculateGradeLetter;
import static org.mohamed.universitymanagementsystem.Utils.CalculateGPA.calculateGradePoints;

@Service
@RequiredArgsConstructor
public class EnrollmentServiceImpl implements EnrollmentService {

    private static final int MAX_CREDIT_HOURS_PER_SEMESTER = 18;
    private static final BigDecimal PASSING_GRADE = BigDecimal.valueOf(50);

    private final EnrollmentRepository enrollmentRepository;
    private final InstructorService instructorService;
    private final StudentService studentService;
    private final CourseService courseService;
    private final CourseRepository courseRepository;
    private final SemesterRepository semesterRepository;

    @Override
    @Transactional(readOnly = true)
    public Page<Enrollment> getEnrollmentsByStudent(UUID studentId, Pageable pageable) {
        return enrollmentRepository.findByStudentId(studentId, pageable);
    }

    @Override
    @Transactional
    public void dropEnrollment(UUID studentId, UUID enrollmentId) {
        if (studentId == null || enrollmentId == null) {
            throw new IllegalArgumentException("Student ID and Enrollment ID cannot be null.");
        }

        Enrollment enrollment = enrollmentRepository.findByIdAndStudentId(enrollmentId, studentId)
                .orElseThrow(() -> new EnrollmentNotFoundException(
                        "Enrollment not found with ID: " + enrollmentId + " for student ID: " + studentId));

        if (!Boolean.TRUE.equals(enrollment.getSemester().getIsActive())) {
            throw new BusinessRuleException("Cannot drop a course from an inactive semester.");
        }

        if (enrollment.getStatus() != EnrollmentStatus.ENROLLED) {
            throw new BusinessRuleException("Only ENROLLED courses can be dropped.");
        }

        enrollment.setStatus(EnrollmentStatus.DROPPED);
        enrollmentRepository.save(enrollment);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<Enrollment> getEnrollmentsByCourse(UUID instructorId, UUID courseId, Pageable pageable) {
        if (instructorId == null) {
            throw new IllegalArgumentException("Instructor ID cannot be null.");
        }
        if (courseId == null) {
            throw new IllegalArgumentException("Course ID cannot be null.");
        }

        instructorService.getInstructorById(instructorId);
        Course course = courseService.getCourseById(courseId);

        if (course.getInstructor() == null || !course.getInstructor().getId().equals(instructorId)) {
            throw new ForbiddenException("Instructor is not assigned to this course.");
        }

        return enrollmentRepository.findByCourseId(courseId, pageable);
    }

    @Override
    @Transactional
    public Enrollment updateGrade(UUID instructorId, UUID enrollmentId, UpdateEnrollmentRequest updateEnrollmentRequest) {
        // 1. Null checks
        if (instructorId == null) {
            throw new IllegalArgumentException("Instructor ID cannot be null.");
        }
        if (enrollmentId == null) {
            throw new IllegalArgumentException("Enrollment ID cannot be null.");
        }
        if (updateEnrollmentRequest == null || updateEnrollmentRequest.getNumericGrade() == null) {
            throw new IllegalArgumentException("Numeric grade cannot be null.");
        }

        // 2. Validate grade range (0.0 -> 100.0)
        BigDecimal grade = updateEnrollmentRequest.getNumericGrade();
        if (grade.compareTo(BigDecimal.ZERO) < 0 || grade.compareTo(new BigDecimal("100")) > 0) {
            throw new IllegalArgumentException("Numeric grade must be between 0 and 100.");
        }

        // 3. Check Instructor exists
        instructorService.getInstructorById(instructorId);

        // 4. Check Enrollment exists
        Enrollment enrollment = enrollmentRepository.findById(enrollmentId)
                .orElseThrow(() -> new EnrollmentNotFoundException("Enrollment not found with ID: " + enrollmentId));

        // 5. Verify Instructor is assigned to this course (with null guard)
        if (enrollment.getCourse().getInstructor() == null
                || !enrollment.getCourse().getInstructor().getId().equals(instructorId)) {
            throw new ForbiddenException("Instructor is not assigned to this course.");
        }

        // 6. Prevent grading a dropped enrollment (COMPLETED remains updatable per SRS §2/§3)
        if (enrollment.getStatus() == EnrollmentStatus.DROPPED) {
            throw new BusinessRuleException("Cannot update grade for a dropped enrollment.");
        }

        enrollment.setNumericGrade(grade);
        String letterGrade = calculateGradeLetter(grade);
        enrollment.setLetterGrade(letterGrade);

        BigDecimal gradePoints = calculateGradePoints(letterGrade);
        enrollment.setGradePoints(gradePoints);
        enrollment.setStatus(EnrollmentStatus.COMPLETED);
        Enrollment savedEnrollment = enrollmentRepository.save(enrollment);
        studentService.recalculateAndUpdateCgpa(savedEnrollment.getStudent().getId());
        return savedEnrollment;
    }

    @Override
    @Transactional
    public Enrollment enrollStudent(UUID studentId, CreateEnrollmentRequest createEnrollmentRequest) {
        // 1. Null checks
        if (studentId == null) {
            throw new IllegalArgumentException("Student ID cannot be null.");
        }
        if (createEnrollmentRequest == null || createEnrollmentRequest.getCourseId() == null) {
            throw new IllegalArgumentException("Course ID cannot be null.");
        }
        if (createEnrollmentRequest.getSemesterId() == null) {
            throw new IllegalArgumentException("Semester ID cannot be null.");
        }

        UUID courseId = createEnrollmentRequest.getCourseId();
        UUID semesterId = createEnrollmentRequest.getSemesterId();

        // 2. Fetch Student, Course (with pessimistic lock) & Semester
        Student student = studentService.getStudentProfile(studentId);

        Course course = courseRepository.findByIdWithLock(courseId)
                .orElseThrow(() -> new CourseNotFoundException(
                        String.format("Course has ID : %s not found.", courseId)));

        if (!student.getDepartment().getId().equals(course.getDepartment().getId())) {
            throw new BusinessRuleException(
                    "You can only enroll in courses belonging to your department ("
                            + student.getDepartment().getName() + ")."
            );
        }
        Semester semester = semesterRepository.findById(semesterId)
                .orElseThrow(() -> new SemesterNotFoundException(
                        String.format("Semester with ID %s not found.", semesterId)));

        // 3. Check if semester, student & course are active
        if (!Boolean.TRUE.equals(semester.getIsActive())) {
            throw new BusinessRuleException("Cannot enroll in an inactive semester.");
        }
        if (!Boolean.TRUE.equals(student.getIsActive())) {
            throw new BusinessRuleException("Inactive student cannot enroll in courses.");
        }
        if (!Boolean.TRUE.equals(course.getIsActive())) {
            throw new BusinessRuleException("Cannot enroll in an inactive course.");
        }

        // 4. Prevent enrolling in a previously passed course (SRS §5.2)
        if (enrollmentRepository.hasStudentPassedCourse(studentId, course.getId(), PASSING_GRADE)) {
            throw new DuplicateResourceException("Student has already passed this course.");
        }

        // 5. Prevent duplicate enrollment in the same semester (allow reactivating DROPPED)
        Optional<Enrollment> existingInSemester = enrollmentRepository
                .findByStudentIdAndCourseIdAndSemesterId(studentId, course.getId(), semesterId);
        if (existingInSemester.isPresent() && existingInSemester.get().getStatus() != EnrollmentStatus.DROPPED) {
            throw new DuplicateResourceException("Student is already enrolled in or completed this course for this semester.");
        }

        // 6. Check course capacity
        int currentEnrolled = enrollmentRepository
                .countByCourseIdAndSemesterIdAndStatus(course.getId(), semesterId, EnrollmentStatus.ENROLLED);
        if (currentEnrolled >= course.getMaxCapacity()) {
            throw new BusinessRuleException("Course has reached its maximum capacity.", HttpStatus.CONFLICT);
        }

        // 7. Validate prerequisite completion in a prior semester (SRS §5.2)
        Course prerequisite = course.getPrerequisiteCourse();
        if (prerequisite != null
                && !enrollmentRepository.hasStudentPassedCourseInPriorSemester(
                        studentId, prerequisite.getId(), semesterId, PASSING_GRADE)) {
            throw new BusinessRuleException(
                    "Prerequisite course not completed with a passing grade in a prior semester: "
                            + prerequisite.getCourseCode());
        }

        // 8. Load active enrollments with courses & schedules for credit-limit and conflict checks
        List<Enrollment> activeEnrollments = enrollmentRepository
                .findActiveEnrollmentsWithCourseAndSchedules(studentId, semesterId);

        int currentCredits = activeEnrollments.stream()
                .mapToInt(e -> e.getCourse().getCreditHours())
                .sum();
        if (currentCredits + course.getCreditHours() > MAX_CREDIT_HOURS_PER_SEMESTER) {
            throw new BusinessRuleException(
                    String.format("Credit hour limit exceeded (%d + %d > %d).",
                            currentCredits, course.getCreditHours(), MAX_CREDIT_HOURS_PER_SEMESTER));
        }

        // 9. Validate no schedule conflict (SRS §5.2)
        if (hasScheduleConflict(course.getSchedules(), activeEnrollments)) {
            throw new BusinessRuleException("Course schedule conflicts with an already enrolled course in this semester.");
        }

        // 10. Reactivate DROPPED enrollment if present (respects uk_student_course_semester), else create new
        if (existingInSemester.isPresent()) {
            Enrollment dropped = existingInSemester.get();
            dropped.setStatus(EnrollmentStatus.ENROLLED);
            dropped.setNumericGrade(null);
            dropped.setLetterGrade(null);
            dropped.setGradePoints(null);
            dropped.setEnrolledAt(LocalDateTime.now());
            return enrollmentRepository.save(dropped);
        }

        Enrollment enrollment = new Enrollment();
        enrollment.setStudent(student);
        enrollment.setCourse(course);
        enrollment.setSemester(semester);
        enrollment.setStatus(EnrollmentStatus.ENROLLED);

        return enrollmentRepository.save(enrollment);
    }

    private boolean hasScheduleConflict(List<CourseSchedule> newSchedules, List<Enrollment> activeEnrollments) {
        if (newSchedules == null || newSchedules.isEmpty() || activeEnrollments.isEmpty()) {
            return false;
        }
        for (CourseSchedule newSlot : newSchedules) {
            for (Enrollment active : activeEnrollments) {
                List<CourseSchedule> existingSchedules = active.getCourse().getSchedules();
                if (existingSchedules == null) {
                    continue;
                }
                for (CourseSchedule existingSlot : existingSchedules) {
                    if (newSlot.getDayOfWeek() == existingSlot.getDayOfWeek()
                            && existingSlot.getStartTime().isBefore(newSlot.getEndTime())
                            && newSlot.getStartTime().isBefore(existingSlot.getEndTime())) {
                        return true;
                    }
                }
            }
        }
        return false;
    }
}
