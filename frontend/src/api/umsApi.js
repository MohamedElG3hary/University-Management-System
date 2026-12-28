import api from './axiosInstance';

// ---------- Auth ----------
export const loginApi = (payload) =>
  api.post('/auth/login', payload).then((res) => res.data);

// ---------- Departments ----------
export const getDepartmentsApi = (page = 0, size = 20) =>
  api.get('/departments', { params: { page, size } }).then((res) => res.data);

export const getDepartmentByIdApi = (departmentId) =>
  api.get(`/departments/${departmentId}`).then((res) => res.data);

export const createDepartmentApi = (payload) =>
  api.post('/departments', payload).then((res) => res.data);

export const updateDepartmentApi = (departmentId, payload) =>
  api.put(`/departments/${departmentId}`, payload).then((res) => res.data);

export const deleteDepartmentApi = (departmentId) =>
  api.delete(`/departments/${departmentId}`);

// ---------- Semesters ----------
export const getSemestersApi = (page = 0, size = 20) =>
  api.get('/semesters', { params: { page, size } }).then((res) => res.data);

export const getActiveSemestersApi = (page = 0, size = 50) =>
  api.get('/semesters/active', { params: { page, size } }).then((res) => res.data);

export const createSemesterApi = (payload) =>
  api.post('/semesters', payload).then((res) => res.data);

export const updateSemesterApi = (semesterId, payload) =>
  api.put(`/semesters/${semesterId}`, payload).then((res) => res.data);

export const updateSemesterActivationApi = (semesterId, isActive) =>
  api
    .patch(`/semesters/${semesterId}/active`, { isActive })
    .then((res) => res.data);

// ---------- Admin Users ----------
export const getUsersApi = (page = 0, size = 20) =>
  api.get('/admin/users', { params: { page, size } }).then((res) => res.data);

export const createStudentApi = (payload) =>
  api.post('/admin/student', payload).then((res) => res.data);

export const createInstructorApi = (payload) =>
  api.post('/admin/instructor', payload).then((res) => res.data);

export const updateUserStatusApi = (userId, isActive) =>
  api
    .patch(`/admin/users/${userId}/status`, { isActive })
    .then((res) => res.data);

// ---------- Courses ----------
export const getCoursesApi = (page = 0, size = 20, departmentId) =>
  api
    .get('/courses', {
      params: {
        page,
        size,
        ...(departmentId ? { departmentId } : {}),
      },
    })
    .then((res) => res.data);

export const getCourseByIdApi = (courseId) =>
  api.get(`/courses/${courseId}`).then((res) => res.data);

export const createCourseApi = (payload) =>
  api.post('/courses', payload).then((res) => res.data);

export const updateCourseApi = (courseId, payload) =>
  api.put(`/courses/${courseId}`, payload).then((res) => res.data);

export const deleteCourseApi = (courseId) =>
  api.delete(`/courses/${courseId}`);

// ---------- Students & Enrollments ----------
export const getStudentProfileApi = (studentId) =>
  api.get(`/students/${studentId}`).then((res) => res.data);

export const getStudentEnrollmentsApi = (studentId, page = 0, size = 50) =>
  api
    .get(`/students/${studentId}/enrollments`, { params: { page, size } })
    .then((res) => res.data);

export const getAvailableCoursesApi = (
  studentId,
  semesterId,
  page = 0,
  size = 100
) =>
  api
    .get(`/students/${studentId}/available-courses`, {
      params: { semesterId, page, size },
    })
    .then((res) => res.data);

export const enrollStudentApi = (studentId, payload) =>
  api
    .post(`/students/${studentId}/enrollments`, payload)
    .then((res) => res.data);

export const dropEnrollmentApi = (studentId, enrollmentId) =>
  api.delete(`/students/${studentId}/enrollments/${enrollmentId}`);

// ---------- Instructors & Grading ----------
export const getInstructorCoursesApi = (instructorId, page = 0, size = 50) =>
  api
    .get(`/instructors/${instructorId}/courses`, { params: { page, size } })
    .then((res) => res.data);

export const getCourseEnrollmentsApi = (
  instructorId,
  courseId,
  page = 0,
  size = 50
) =>
  api
    .get(`/instructors/${instructorId}/courses/${courseId}/enrollments`, {
      params: { page, size },
    })
    .then((res) => res.data);

export const updateEnrollmentGradeApi = (
  instructorId,
  enrollmentId,
  numericGrade
) =>
  api
    .patch(`/instructors/${instructorId}/enrollments/${enrollmentId}/grade`, {
      numericGrade,
    })
    .then((res) => res.data);
