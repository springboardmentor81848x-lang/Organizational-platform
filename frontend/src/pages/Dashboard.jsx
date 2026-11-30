import { useAuth } from '../context/AuthContext'
import AdminDashboard from './dashboards/AdminDashboard'
import DeptHeadDashboard from './dashboards/DeptHeadDashboard'
import EmployeeDashboard from './dashboards/EmployeeDashboard'
import HrDashboard from './dashboards/HrDashboard'
import ManagerDashboard from './dashboards/ManagerDashboard'
import MentorDashboard from './dashboards/MentorDashboard'

const BY_ROLE = { EMPLOYEE: EmployeeDashboard, MANAGER: ManagerDashboard, MENTOR: MentorDashboard, HR: HrDashboard, DEPT_HEAD: DeptHeadDashboard, ADMIN: AdminDashboard }

/** Sends each role to its own dashboard component; there is no shared generic dashboard. */
export default function Dashboard() {
  const { user } = useAuth()
  const View = BY_ROLE[user.role]
  return <View />
}
