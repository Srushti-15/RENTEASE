import { useState, type ReactNode } from 'react'
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from '../features/auth/services/authService'
import type {
  AuthUser,
  LoginPayload,
  RegisterPayload,
} from '../features/auth/types'
import { AuthContext } from './authContextValue'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => getCurrentUser())

  const login = (payload: LoginPayload): AuthUser => {
    const authenticated = loginUser(payload)
    setUser(authenticated)
    return authenticated
  }

  const register = (payload: RegisterPayload): AuthUser => {
    const created = registerUser(payload)
    setUser(created)
    return created
  }

  const logout = () => {
    logoutUser()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
