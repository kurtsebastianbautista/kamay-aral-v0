import { createBrowserRouter, Navigate } from 'react-router-dom'
import LoginPage from '@/pages/auth/LoginPage'
import RegisterPage from '@/pages/auth/RegisterPage'
import ChangeCredentialsPage from '@/pages/auth/ChangeCredentialsPage'
import RoleGuard from '@/components/shared/RoleGuard'
import FirstLoginGuard from '@/components/shared/FirstLoginGuard'
import StudentLayout from '@/components/layouts/StudentLayout'
import TeacherLayout from '@/components/layouts/TeacherLayout'
import AdminLayout from '@/components/layouts/AdminLayout'
import StudentHomePage from '@/pages/student/HomePage'
import StudentLearnPage from '@/pages/student/LearnPage'
import StudentProfilePage from '@/pages/student/ProfilePage'
import ModuleDetailPage from '@/pages/student/ModuleDetailPage'
import LearningViewerPage from '@/pages/student/LearningViewerPage'
import ModuleQuizPage from '@/pages/student/ModuleQuizPage'
import TeacherDashboardPage from '@/pages/teacher/DashboardPage'
import TeacherStudentsPage from '@/pages/teacher/StudentsPage'
import TeacherModulesPage from '@/pages/teacher/ModulesPage'
import TeacherAnalyticsPage from '@/pages/teacher/AnalyticsPage'
import TeacherProfilePage from '@/pages/teacher/ProfilePage'
import AdminDashboardPage from '@/pages/admin/DashboardPage'
import AdminTeachersPage from '@/pages/admin/TeachersPage'
import AdminStudentsPage from '@/pages/admin/StudentsPage'
import AdminCodesPage from '@/pages/admin/CodesPage'
import AdminProfilePage from '@/pages/admin/ProfilePage'

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  { path: '/change-credentials', element: <ChangeCredentialsPage /> },

  {
    path: '/student',
    element: (
      <RoleGuard role="student">
        <FirstLoginGuard>
          <StudentLayout />
        </FirstLoginGuard>
      </RoleGuard>
    ),
    children: [
      { index: true, element: <Navigate to="home" replace /> },
      { path: 'home', element: <StudentHomePage /> },
      { path: 'learn', element: <StudentLearnPage /> },
      { path: 'learn/:moduleId', element: <ModuleDetailPage /> },
      { path: 'learn/:moduleId/quiz', element: <ModuleQuizPage /> },
      { path: 'learn/:moduleId/:submoduleId', element: <LearningViewerPage /> },
      { path: 'profile', element: <StudentProfilePage /> },
    ],
  },

  {
    path: '/teacher',
    element: (
      <RoleGuard role="teacher">
        <TeacherLayout />
      </RoleGuard>
    ),
    children: [
      { index: true, element: <Navigate to="dashboard" replace /> },
      { path: 'dashboard', element: <TeacherDashboardPage /> },
      { path: 'students', element: <TeacherStudentsPage /> },
      { path: 'modules', element: <TeacherModulesPage /> },
      { path: 'analytics', element: <TeacherAnalyticsPage /> },
      { path: 'profile', element: <TeacherProfilePage /> },
    ],
  },

  {
    path: '/admin',
    element: (
      <RoleGuard role="admin">
        <AdminLayout />
      </RoleGuard>
    ),
    children: [
      { index: true, element: <Navigate to="dashboard" replace /> },
      { path: 'dashboard', element: <AdminDashboardPage /> },
      { path: 'teachers', element: <AdminTeachersPage /> },
      { path: 'students', element: <AdminStudentsPage /> },
      { path: 'codes', element: <AdminCodesPage /> },
      { path: 'profile', element: <AdminProfilePage /> },
    ],
  },

  { path: '/', element: <Navigate to="/login" replace /> },
  { path: '*', element: <Navigate to="/login" replace /> },
])
