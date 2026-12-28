import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './components/AppLayout';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import LoginPage from './pages/LoginPage';
import AddCoursePage from './pages/admin/AddCoursePage';
import AddInstructorPage from './pages/admin/AddInstructorPage';
import AddStudentPage from './pages/admin/AddStudentPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import CoursesPage from './pages/admin/CoursesPage';
import DepartmentsPage from './pages/admin/DepartmentsPage';
import SemestersPage from './pages/admin/SemestersPage';
import UsersPage from './pages/admin/UsersPage';
import CourseEnrollmentsPage from './pages/instructor/CourseEnrollmentsPage';
import InstructorDashboard from './pages/instructor/InstructorDashboard';
import CourseRegistrationPage from './pages/student/CourseRegistrationPage';
import StudentDashboard from './pages/student/StudentDashboard';
import StudentGradesPage from './pages/student/StudentGradesPage';
import StudentProfilePage from './pages/student/StudentProfilePage';

function RootRedirect() {
  const { isAuthenticated, role } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (role === 'ADMIN') return <Navigate to="/admin" replace />;
  if (role === 'INSTRUCTOR') return <Navigate to="/instructor" replace />;
  return <Navigate to="/student" replace />;
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={<RootRedirect />} />

            {/* Admin Portal */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AppLayout>
                    <AdminDashboard />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/departments"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AppLayout>
                    <DepartmentsPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/semesters"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AppLayout>
                    <SemestersPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AppLayout>
                    <UsersPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/students/new"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AppLayout>
                    <AddStudentPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/instructors/new"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AppLayout>
                    <AddInstructorPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/courses"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AppLayout>
                    <CoursesPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/courses/new"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AppLayout>
                    <AddCoursePage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            {/* Student Portal (STUDENT & ADMIN per SecurityConfig) */}
            <Route
              path="/student"
              element={
                <ProtectedRoute allowedRoles={['STUDENT', 'ADMIN']}>
                  <AppLayout>
                    <StudentDashboard />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/register"
              element={
                <ProtectedRoute allowedRoles={['STUDENT', 'ADMIN']}>
                  <AppLayout>
                    <CourseRegistrationPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/grades"
              element={
                <ProtectedRoute allowedRoles={['STUDENT', 'ADMIN']}>
                  <AppLayout>
                    <StudentGradesPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/profile"
              element={
                <ProtectedRoute allowedRoles={['STUDENT', 'ADMIN']}>
                  <AppLayout>
                    <StudentProfilePage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            {/* Instructor Portal (INSTRUCTOR & ADMIN per SecurityConfig) */}
            <Route
              path="/instructor"
              element={
                <ProtectedRoute allowedRoles={['INSTRUCTOR', 'ADMIN']}>
                  <AppLayout>
                    <InstructorDashboard />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/instructor/courses/:courseId/enrollments"
              element={
                <ProtectedRoute allowedRoles={['INSTRUCTOR', 'ADMIN']}>
                  <AppLayout>
                    <CourseEnrollmentsPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<RootRedirect />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}
