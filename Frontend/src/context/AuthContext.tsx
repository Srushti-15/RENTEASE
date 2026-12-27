import { useState, type ReactNode } from 'react'
import {
  getCurrentUser,
  loginAdmin,
  loginUser,
  logoutUser,
  registerUser,
  updateProfile,
} from '../features/auth/services/authService'
import type {
  AuthUser,
  LoginPayload,
  RegisterPayload,
  UpdateProfilePayload,
} from '../features/auth/types'
import { getStoredToken } from '../services/storage/authStorage'
import { AuthContext } from './authContextValue'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => getCurrentUser())
  const [token, setToken] = useState<string | null>(() => getStoredToken())

  const login = async (payload: LoginPayload): Promise<AuthUser> => {
    const auth = await loginUser(payload)
    setToken(auth.token)
    setUser(auth.user)
    return auth.user
  }

  const adminLogin = async (payload: LoginPayload): Promise<AuthUser> => {
    const auth = await loginAdmin(payload)
    setToken(auth.token)
    setUser(auth.user)
    return auth.user
  }

  const register = async (payload: RegisterPayload): Promise<AuthUser> => {
    const auth = await registerUser(payload)
    setToken(auth.token)
    setUser(auth.user)
    return auth.user
  }

  const updateUserProfile = async (
    payload: UpdateProfilePayload
  ): Promise<AuthUser> => {
    const updated = await updateProfile(payload)
    setUser(updated)
    return updated
  }

  const logout = () => {
    logoutUser()
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        adminLogin,
        register,
        updateUserProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
