export type UserRole = 'Admin' | 'Owner' | 'Tenant' | 'Public'

export const USER_ROLES: readonly UserRole[] = [
  'Admin',
  'Owner',
  'Tenant',
  'Public',
] as const

export interface AuthUser {
  id: number
  name: string
  email: string
  role: UserRole
  phone?: string | null
  adminDepartment?: string | null
  companyName?: string | null
  occupation?: string | null
  city?: string | null
}

export interface AuthResponse {
  token: string
  user: AuthUser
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
  phone: string
  adminDepartment?: string
  companyName?: string
  occupation?: string
  city?: string
}

export const ROLE_ROUTE_MAP: Record<UserRole, string> = {
  Admin: '#/admin',
  Owner: '#/owner',
  Tenant: '#/tenant',
  Public: '#/public',
}
