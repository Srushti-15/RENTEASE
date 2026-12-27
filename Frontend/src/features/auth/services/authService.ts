import { API_BASE_URL } from '../../../config/api'
import {
  getStoredSession,
  getStoredToken,
  saveStoredSession,
  saveStoredToken,
} from '../../../services/storage/authStorage'
import type {
  AuthResponse,
  AuthUser,
  LoginPayload,
  RegisterPayload,
  UpdateProfilePayload,
  UserRole,
} from '../types'

async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { message?: string }
    if (data?.message) return data.message
  } catch {
    // ignore JSON parse failure
  }
  return `Request failed with status ${response.status}.`
}

async function apiFetch(input: string, init?: RequestInit): Promise<Response> {
  try {
    return await fetch(input, init)
  } catch {
    throw new Error(
      `Cannot connect to the RentEase backend server (${API_BASE_URL}). Please make sure the Backend is running.`
    )
  }
}

export async function registerUser(payload: RegisterPayload): Promise<AuthResponse> {
  const response = await apiFetch(`${API_BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response))
  }

  const data = (await response.json()) as AuthResponse
  saveStoredToken(data.token)
  saveStoredSession(data.user)
  return data
}

export async function loginUser(payload: LoginPayload): Promise<AuthResponse> {
  const response = await apiFetch(`${API_BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response))
  }

  const data = (await response.json()) as AuthResponse
  saveStoredToken(data.token)
  saveStoredSession(data.user)
  return data
}

export async function loginAdmin(payload: LoginPayload): Promise<AuthResponse> {
  const response = await apiFetch(`${API_BASE_URL}/api/auth/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response))
  }

  const data = (await response.json()) as AuthResponse
  saveStoredToken(data.token)
  saveStoredSession(data.user)
  return data
}

export async function fetchRolePanelInfo(
  role: UserRole
): Promise<{ panel: string; message: string; user: AuthUser }> {
  const token = getStoredToken()
  if (!token) {
    throw new Error('Missing authentication token.')
  }

  const response = await apiFetch(
    `${API_BASE_URL}/api/panels/${role.toLowerCase()}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  )

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response))
  }

  return (await response.json()) as {
    panel: string
    message: string
    user: AuthUser
  }
}

export function logoutUser(): void {
  saveStoredToken(null)
  saveStoredSession(null)
}

export function getCurrentUser(): AuthUser | null {
  const token = getStoredToken()
  if (!token) return null
  return getStoredSession()
}

export async function updateProfile(
  payload: UpdateProfilePayload
): Promise<AuthUser> {
  const token = getStoredToken()
  if (!token) {
    throw new Error('You must be logged in to update your profile.')
  }

  const response = await apiFetch(`${API_BASE_URL}/api/auth/profile`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response))
  }

  const updatedUser = (await response.json()) as AuthUser
  saveStoredSession(updatedUser)
  return updatedUser
}
