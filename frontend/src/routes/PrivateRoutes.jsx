import { lazy } from 'react'
import { Route } from 'react-router-dom'
import ProtectedRoute from '../components/ProtectedRoute'

const Dashboard = lazy(() => import('../pages/Dashboard'))
const Departments = lazy(() => import('../pages/Departments'))
const Courses = lazy(() => import('../pages/Courses'))
const CourseDetail = lazy(() => import('../pages/Courses/detail'))
const Subjects = lazy(() => import('../pages/Subjects'))
const Students = lazy(() => import('../pages/Students'))
const Faculty = lazy(() => import('../pages/Faculty'))
const Attendance = lazy(() => import('../pages/Attendance'))
const Reports = lazy(() => import('../pages/Reports'))
const Messages = lazy(() => import('../pages/Messages'))
const Notifications = lazy(() => import('../pages/Notifications'))
const Announcements = lazy(() => import('../pages/Announcements'))
const Settings = lazy(() => import('../pages/Settings'))
const Profile = lazy(() => import('../pages/Profile'))

const PrivateRoutes = [
  // Admin
  <Route key="admin-dashboard" path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><Dashboard /></ProtectedRoute>} />,
  <Route key="admin-departments" path="/admin/departments" element={<ProtectedRoute allowedRoles={['admin']}><Departments /></ProtectedRoute>} />,
  <Route key="admin-courses" path="/admin/courses" element={<ProtectedRoute allowedRoles={['admin']}><Courses /></ProtectedRoute>} />,
  <Route key="admin-courses-detail" path="/admin/courses/:id" element={<ProtectedRoute allowedRoles={['admin']}><CourseDetail /></ProtectedRoute>} />,
  <Route key="admin-subjects" path="/admin/subjects" element={<ProtectedRoute allowedRoles={['admin']}><Subjects /></ProtectedRoute>} />,
  <Route key="admin-students" path="/admin/students" element={<ProtectedRoute allowedRoles={['admin']}><Students /></ProtectedRoute>} />,
  <Route key="admin-faculty" path="/admin/faculty" element={<ProtectedRoute allowedRoles={['admin']}><Faculty /></ProtectedRoute>} />,
  <Route key="admin-reports" path="/admin/reports" element={<ProtectedRoute allowedRoles={['admin']}><Reports /></ProtectedRoute>} />,
  <Route key="admin-messages" path="/admin/messages" element={<ProtectedRoute allowedRoles={['admin']}><Messages /></ProtectedRoute>} />,
  <Route key="admin-notifications" path="/admin/notifications" element={<ProtectedRoute allowedRoles={['admin']}><Notifications /></ProtectedRoute>} />,
  <Route key="admin-announcements" path="/admin/announcements" element={<ProtectedRoute allowedRoles={['admin']}><Announcements /></ProtectedRoute>} />,
  <Route key="admin-settings" path="/admin/settings" element={<ProtectedRoute allowedRoles={['admin']}><Settings /></ProtectedRoute>} />,
  <Route key="admin-profile" path="/admin/profile" element={<ProtectedRoute allowedRoles={['admin']}><Profile /></ProtectedRoute>} />,

  // Faculty
  <Route key="faculty-dashboard" path="/faculty" element={<ProtectedRoute allowedRoles={['faculty']}><Dashboard /></ProtectedRoute>} />,
  <Route key="faculty-attendance" path="/faculty/attendance" element={<ProtectedRoute allowedRoles={['faculty']}><Attendance /></ProtectedRoute>} />,
  <Route key="faculty-reports" path="/faculty/reports" element={<ProtectedRoute allowedRoles={['faculty']}><Reports /></ProtectedRoute>} />,
  <Route key="faculty-messages" path="/faculty/messages" element={<ProtectedRoute allowedRoles={['faculty']}><Messages /></ProtectedRoute>} />,
  <Route key="faculty-notifications" path="/faculty/notifications" element={<ProtectedRoute allowedRoles={['faculty']}><Notifications /></ProtectedRoute>} />,
  <Route key="faculty-profile" path="/faculty/profile" element={<ProtectedRoute allowedRoles={['faculty']}><Profile /></ProtectedRoute>} />,

  // Student
  <Route key="student-dashboard" path="/student" element={<ProtectedRoute allowedRoles={['student']}><Dashboard /></ProtectedRoute>} />,
  <Route key="student-attendance" path="/student/attendance" element={<ProtectedRoute allowedRoles={['student']}><Attendance /></ProtectedRoute>} />,
  <Route key="student-messages" path="/student/messages" element={<ProtectedRoute allowedRoles={['student']}><Messages /></ProtectedRoute>} />,
  <Route key="student-notifications" path="/student/notifications" element={<ProtectedRoute allowedRoles={['student']}><Notifications /></ProtectedRoute>} />,
  <Route key="student-profile" path="/student/profile" element={<ProtectedRoute allowedRoles={['student']}><Profile /></ProtectedRoute>} />,
]

export default PrivateRoutes
