import { useEffect, useState } from 'react'
import { AdminLoginPage } from '../features/admin/pages/AdminLoginPage'
import { ROLE_ROUTE_MAP, type AuthUser, type UserRole } from '../features/auth/types'
import { AdminPanel } from '../features/dashboard/pages/AdminPanel'
import { OwnerPanel } from '../features/dashboard/pages/OwnerPanel'
import { PublicPanel } from '../features/dashboard/pages/PublicPanel'
import { TenantPanel } from '../features/dashboard/pages/TenantPanel'
import { useAuth } from '../hooks/useAuth'
import { HomePage } from '../pages/Home/HomePage'
import { NotFoundPage } from '../pages/NotFound/NotFoundPage'
import { UnauthorizedPage } from '../pages/Unauthorized/UnauthorizedPage'

const ROUTE_TO_ROLE: Record<string, UserRole> = {
  '#/admin': 'Admin',
  '#/owner': 'Owner',
  '#/tenant': 'Tenant',
  '#/public': 'Public',
}

function getNormalizedHash(): string {
  const hash = window.location.hash
  if (!hash || hash === '#') return '#/'
  return hash
}

export function AppRouter() {
  const { user, logout } = useAuth()
  const [hash, setHash] = useState<string>(() => getNormalizedHash())

  useEffect(() => {
    const onHashChange = () => setHash(getNormalizedHash())
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const effectiveHash = user && hash === '#/' ? ROLE_ROUTE_MAP[user.role] : hash

  useEffect(() => {
    const targetHash = user
      ? effectiveHash
      : hash === '#/admin-login' || hash === '#/admin'
        ? '#/admin-login'
        : '#/'
    if (window.location.hash !== targetHash) {
      window.history.replaceState(null, '', targetHash)
    }
  }, [effectiveHash, hash, user])

  const handleAuthenticated = (authenticatedUser: AuthUser) => {
    setHash(ROLE_ROUTE_MAP[authenticatedUser.role])
  }

  const handleLogout = () => {
    const wasAdmin = user?.role === 'Admin'
    logout()
    setHash(wasAdmin ? '#/admin-login' : '#/')
  }

  // Unauthenticated users: Admin routes show AdminLoginPage; others show HomePage.
  if (!user) {
    if (hash === '#/admin-login' || hash === '#/admin') {
      return <AdminLoginPage onAuthenticated={handleAuthenticated} />
    }
    return <HomePage onAuthenticated={handleAuthenticated} />
  }

  const requiredRole = ROUTE_TO_ROLE[effectiveHash]
  if (!requiredRole) {
    return <NotFoundPage onGoHome={() => setHash(ROLE_ROUTE_MAP[user.role])} />
  }

  // Enforce strict role isolation: users can only open their own role's panel.
  if (requiredRole !== user.role) {
    return <UnauthorizedPage userRole={user.role} onNavigate={setHash} />
  }

  return renderPanelForRole(user.role, handleLogout)
}

function renderPanelForRole(role: UserRole, onLogout: () => void) {
  switch (role) {
    case 'Admin':
      return <AdminPanel onLogout={onLogout} />
    case 'Owner':
      return <OwnerPanel onLogout={onLogout} />
    case 'Tenant':
      return <TenantPanel onLogout={onLogout} />
    case 'Public':
      return <PublicPanel onLogout={onLogout} />
  }
}
