import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import RoleGuard from './components/RoleGuard'
import Dashboard from './pages/Dashboard'
import ForgotPassword from './pages/ForgotPassword'
import Login from './pages/Login'
import NotFound from './pages/NotFound'
import OAuthCallback from './pages/OAuthCallback'
import Profile from './pages/Profile'
import ResetPassword from './pages/ResetPassword'
import MySkills from './pages/employee/MySkills'
import MyTeam from './pages/manager/MyTeam'
import SkillReviews from './pages/manager/SkillReviews'
import TeamInventory from './pages/manager/TeamInventory'
import Competencies from './pages/hr/Competencies'
import Directory from './pages/hr/Directory'
import RoleRequirements from './pages/hr/RoleRequirements'
import DeptOverview from './pages/dept/Overview'
import SkillMatrix from './pages/dept/SkillMatrix'
import AdminUsers from './pages/admin/Users'
import AdminRoles from './pages/admin/Roles'
import OrgSetup from './pages/admin/OrgSetup'
import AuditLogs from './pages/admin/AuditLogs'

/** Route access mirrors the backend rules; the backend remains the real enforcement point. */
export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/oauth/callback" element={<OAuthCallback />} />
      <Route element={<RoleGuard />}>
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route element={<RoleGuard roles={['EMPLOYEE', 'MENTOR']} />}>
            <Route path="/profile" element={<Profile />} />
            <Route path="/skills" element={<MySkills />} />
          </Route>
          <Route element={<RoleGuard roles={['MANAGER']} />}>
            <Route path="/team" element={<MyTeam />} />
            <Route path="/team/inventory" element={<TeamInventory />} />
            <Route path="/team/reviews" element={<SkillReviews />} />
          </Route>
          <Route element={<RoleGuard roles={['HR']} />}>
            <Route path="/hr/directory" element={<Directory />} />
            <Route path="/hr/requirements" element={<RoleRequirements />} />
          </Route>
          <Route element={<RoleGuard roles={['HR', 'ADMIN']} />}>
            <Route path="/hr/competencies" element={<Competencies />} />
          </Route>
          <Route element={<RoleGuard roles={['DEPT_HEAD']} />}>
            <Route path="/dept/overview" element={<DeptOverview />} />
            <Route path="/dept/matrix" element={<SkillMatrix />} />
          </Route>
          <Route element={<RoleGuard roles={['ADMIN']} />}>
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/roles" element={<AdminRoles />} />
            <Route path="/admin/org" element={<OrgSetup />} />
            <Route path="/admin/audit" element={<AuditLogs />} />
          </Route>
        </Route>
      </Route>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
