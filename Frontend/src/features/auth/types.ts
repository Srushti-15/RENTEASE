export type UserRole = 'Admin' | 'Owner' | 'Tenant' | 'Public'

export const USER_ROLES: readonly UserRole[] = [
  'Admin',
  'Owner',
  'Tenant',
  'Public',
] as const

export interface StoredUser {
  id: string
  name: string
  email: string
  password: string
  role: UserRole
  createdAt: string
}

export interface AuthUser {
  id: string
  name: string
  email: string
  role: UserRole
}

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload {
  name: string
  email: string
  password: string
  confirmPassword: string
  role: UserRole
}

export const ROLE_ROUTE_MAP: Record<UserRole, string> = {
  Admin: '#/admin',
  Owner: '#/owner',
  Tenant: '#/tenant',
  Public: '#/public',
}
