import { useState, type FormEvent } from 'react'
import { useAuth } from '../../../hooks/useAuth'
import type { AuthUser } from '../../auth/types'
import './AdminLoginPage.tsx.css'

interface AdminLoginPageProps {
  onAuthenticated: (user: AuthUser) => void
}

export function AdminLoginPage({ onAuthenticated }: AdminLoginPageProps) {
  const { adminLogin } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)
    try {
      const user = await adminLogin({ email, password })
      onAuthenticated(user)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to login as Admin.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="admin-login-page">
      <div className="admin-login-card" role="region" aria-label="Admin Login">
        <div className="admin-login-card__header">
          <span className="admin-login-card__badge" aria-hidden="true">
            AD
          </span>
          <div>
            <h1>RentEase Admin Portal</h1>
            <p>Sign in with your administrator credentials</p>
          </div>
        </div>

        {error && (
          <div className="admin-login-card__error" role="alert">
            {error}
          </div>
        )}

        <form className="admin-login-form" onSubmit={handleSubmit} noValidate>
          <div className="admin-login-field">
            <label htmlFor="admin-email">Admin Email</label>
            <input
              id="admin-email"
              type="email"
              placeholder="admin@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="admin-login-field">
            <label htmlFor="admin-password">Password</label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter admin password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                style={{ paddingRight: '56px' }}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                style={{
                  position: 'absolute',
                  right: '10px',
                  border: 'none',
                  background: 'transparent',
                  color: '#1d4ed8',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="admin-login-submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Signing in...' : 'Login to Admin Dashboard'}
          </button>
        </form>

        <div className="admin-login-footer">
          Owner or Tenant? <a href="#/">Go to Main Login</a>
        </div>
      </div>
    </main>
  )
}
