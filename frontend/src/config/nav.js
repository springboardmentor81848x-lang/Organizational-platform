/**
 * Sidebar per role (Doc B). Only pages that are built and connected to the backend are listed;
 * the remaining Doc B menu items arrive with their milestones.
 */
export const ROLE_LABEL = {
  EMPLOYEE: 'Employee', MANAGER: 'Team Lead / Manager', MENTOR: 'Mentor',
  HR: 'HR Specialist', DEPT_HEAD: 'Department Head', ADMIN: 'System Administrator',
}

export const ROLE_ACCENT = {
  EMPLOYEE: 'lav', MANAGER: 'sky', MENTOR: 'mint', HR: 'peach', DEPT_HEAD: 'butter', ADMIN: 'rose',
}

export const NAV = {
  EMPLOYEE: [
    { to: '/dashboard', label: 'Dashboard', icon: 'home' },
    { to: '/profile', label: 'My Profile', icon: 'user' },
    { to: '/skills', label: 'My Skills', icon: 'star' },
  ],
  MANAGER: [
    { to: '/dashboard', label: 'Dashboard', icon: 'home' },
    { to: '/team', label: 'My Team', icon: 'users' },
    { to: '/team/inventory', label: 'Team Skill Inventory', icon: 'grid' },
    { to: '/team/reviews', label: 'Skill Reviews', icon: 'clipboard' },
  ],
  MENTOR: [
    { to: '/dashboard', label: 'Dashboard', icon: 'home' },
    { to: '/profile', label: 'Mentor Profile', icon: 'user' },
    { to: '/skills', label: 'Expertise & Skills', icon: 'star' },
  ],
  HR: [
    { to: '/dashboard', label: 'Dashboard', icon: 'home' },
    { to: '/hr/directory', label: 'Employee Directory', icon: 'users' },
    { to: '/hr/competencies', label: 'Competency Framework', icon: 'book' },
    { to: '/hr/requirements', label: 'Role Requirements', icon: 'target' },
  ],
  DEPT_HEAD: [
    { to: '/dashboard', label: 'Dashboard', icon: 'home' },
    { to: '/dept/overview', label: 'Department Overview', icon: 'building' },
    { to: '/dept/matrix', label: 'Department Skill Matrix', icon: 'chart' },
  ],
  ADMIN: [
    { to: '/dashboard', label: 'Dashboard', icon: 'home' },
    { to: '/admin/users', label: 'User Management', icon: 'users' },
    { to: '/admin/roles', label: 'Roles & Permissions', icon: 'key' },
    { to: '/admin/org', label: 'Department & Team Setup', icon: 'building' },
    { to: '/hr/competencies', label: 'Skill Catalogue Settings', icon: 'book' },
    { to: '/admin/audit', label: 'Audit Logs', icon: 'shield' },
  ],
}

export const LEVELS = ['UNAWARE', 'BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT']
export const levelLabel = (l) => (l ? l.charAt(0) + l.slice(1).toLowerCase() : '')
