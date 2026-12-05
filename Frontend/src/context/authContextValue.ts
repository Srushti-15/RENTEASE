import { createContext } from 'react'
import type {
  AuthUser,
  LoginPayload,
  RegisterPayload,
} from '../features/auth/types'

export interface AuthContextValue {
  user: AuthUser | null
  login: (payload: LoginPayload) => AuthUser
  register: (payload: RegisterPayload) => AuthUser
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
