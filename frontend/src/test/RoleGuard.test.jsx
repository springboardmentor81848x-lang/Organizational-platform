import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import RoleGuard from '../components/RoleGuard'

const mockAuth = vi.hoisted(() => ({ value: { user: null, loading: false } }))
vi.mock('../context/AuthContext', () => ({ useAuth: () => mockAuth.value }))

function renderAt(path, roles) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/login" element={<p>login page</p>} />
        <Route path="/dashboard" element={<p>dashboard page</p>} />
        <Route element={<RoleGuard roles={roles} />}><Route path="/admin" element={<p>admin page</p>} /></Route>
      </Routes>
    </MemoryRouter>,
  )
}

describe('RoleGuard', () => {
  it('sends signed-out visitors to login', () => {
    mockAuth.value = { user: null, loading: false }
    renderAt('/admin', ['ADMIN'])
    expect(screen.getByText('login page')).toBeInTheDocument()
  })
  it('blocks a role that is not allowed, even by direct URL', () => {
    mockAuth.value = { user: { role: 'EMPLOYEE' }, loading: false }
    renderAt('/admin', ['ADMIN'])
    expect(screen.getByText('dashboard page')).toBeInTheDocument()
    expect(screen.queryByText('admin page')).not.toBeInTheDocument()
  })
  it('lets an allowed role through', () => {
    mockAuth.value = { user: { role: 'ADMIN' }, loading: false }
    renderAt('/admin', ['ADMIN'])
    expect(screen.getByText('admin page')).toBeInTheDocument()
  })
})
