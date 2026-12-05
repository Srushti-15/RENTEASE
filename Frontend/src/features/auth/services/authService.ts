import {
  getStoredSession,
  getStoredUsers,
  saveStoredSession,
  saveStoredUsers,
} from '../../../services/storage/authStorage'
import {
  USER_ROLES,
  type AuthUser,
  type LoginPayload,
  type RegisterPayload,
  type StoredUser,
} from '../types'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function toAuthUser(user: StoredUser): AuthUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  }
}

export function registerUser(payload: RegisterPayload): AuthUser {
  const name = payload.name.trim()
  const email = payload.email.trim().toLowerCase()
  const { password, confirmPassword, role } = payload

  if (!name) {
    throw new Error('Please enter your full name.')
  }
  if (!EMAIL_REGEX.test(email)) {
    throw new Error('Please enter a valid email address.')
  }
  if (password.length < 6) {
    throw new Error('Password must be at least 6 characters long.')
  }
  if (password !== confirmPassword) {
    throw new Error('Passwords do not match.')
  }
  if (!USER_ROLES.includes(role)) {
    throw new Error('Please select a valid role.')
  }

  const users = getStoredUsers()
  if (users.some((u) => u.email.toLowerCase() === email)) {
    throw new Error('An account with this email already exists. Please login.')
  }

  const newUser: StoredUser = {
    id: crypto.randomUUID(),
    name,
    email,
    password,
    role,
    createdAt: new Date().toISOString(),
  }

  saveStoredUsers([...users, newUser])
  const authUser = toAuthUser(newUser)
  saveStoredSession(authUser)
  return authUser
}

export function loginUser(payload: LoginPayload): AuthUser {
  const email = payload.email.trim().toLowerCase()
  const { password } = payload

  if (!EMAIL_REGEX.test(email)) {
    throw new Error('Please enter a valid email address.')
  }
  if (!password) {
    throw new Error('Please enter your password.')
  }

  const users = getStoredUsers()
  const matched = users.find((u) => u.email.toLowerCase() === email)

  if (!matched || matched.password !== password) {
    throw new Error('Invalid email or password.')
  }

  // Role is always derived from the authenticated user's registered account,
  // preventing users from switching or escalating to another role during login.
  const authUser = toAuthUser(matched)
  saveStoredSession(authUser)
  return authUser
}

export function logoutUser(): void {
  saveStoredSession(null)
}

export function getCurrentUser(): AuthUser | null {
  return getStoredSession()
}
