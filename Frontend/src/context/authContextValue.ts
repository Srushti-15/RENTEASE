import { createContext } from 'react'
import type {
  AuthUser,
  LoginPayload,
  RegisterPayload,
} from '../features/auth/types'

export interface AuthContextValue {
  user: AuthUser | null
  token: string | null
  login: (payload: LoginPayload) => Promise<AuthUser>
  register: (payload: RegisterPayload) => Promise<AuthUser>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
