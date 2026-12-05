import { useState, type FormEvent } from 'react'
import { useAuth } from '../../../hooks/useAuth'
import { USER_ROLES, type AuthUser, type UserRole } from '../types'
import './AuthCard.css'

type AuthMode = 'login' | 'signin'

interface AuthCardProps {
  onAuthenticated: (user: AuthUser) => void
}

const ROLE_DESCRIPTIONS: Record<UserRole, string> = {
  Admin: 'Platform control',
  Owner: 'Manage properties',
  Tenant: 'Rent & leases',
  Public: 'Browse listings',
}

export function AuthCard({ onAuthenticated }: AuthCardProps) {
  const { login, register } = useAuth()
  const [mode, setMode] = useState<AuthMode>('login')
  const [error, setError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)

  // Login fields
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')

  // Sign-in (create account) fields
  const [name, setName] = useState('')
  const [signInEmail, setSignInEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [role, setRole] = useState<UserRole>('Tenant')

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode)
    setError(null)
  }

  const handleLoginSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    try {
      const user = login({ email: loginEmail, password: loginPassword })
      onAuthenticated(user)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to login.')
    }
  }

  const handleSignInSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    try {
      const user = register({
        name,
        email: signInEmail,
        password,
        confirmPassword,
        role,
      })
      onAuthenticated(user)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create account.')
    }
  }

  return (
    <div className="auth-card" role="region" aria-label="Authentication">
      <div className="auth-card__brand">
        <span className="auth-card__logo" aria-hidden="true">
          RE
        </span>
        <div>
          <h1 className="auth-card__title">RentEase</h1>
          <p className="auth-card__subtitle">
            {mode === 'login'
              ? 'Welcome back. Sign in to your rental portal.'
              : 'Create your account and access your role panel.'}
          </p>
        </div>
      </div>

      <div className="auth-card__tabs" role="tablist" aria-label="Auth mode">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'login'}
          className={`auth-card__tab ${mode === 'login' ? 'is-active' : ''}`}
          onClick={() => switchMode('login')}
        >
          Login
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'signin'}
          className={`auth-card__tab ${mode === 'signin' ? 'is-active' : ''}`}
          onClick={() => switchMode('signin')}
        >
          Sign In
        </button>
      </div>

      {error && (
        <div className="auth-card__error" role="alert">
          {error}
        </div>
      )}

      {mode === 'login' ? (
        <form className="auth-card__form" onSubmit={handleLoginSubmit} noValidate>
          <div className="auth-field">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              placeholder="you@example.com"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="login-password">Password</label>
            <div className="auth-password-wrap">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="auth-password-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <button type="submit" className="auth-submit-btn">
            Login
          </button>

          <p className="auth-card__footer">
            New to RentEase?{' '}
            <button
              type="button"
              className="auth-link-btn"
              onClick={() => switchMode('signin')}
            >
              Sign in here
            </button>
          </p>
        </form>
      ) : (
        <form className="auth-card__form" onSubmit={handleSignInSubmit} noValidate>
          <div className="auth-field">
            <label htmlFor="signin-name">Full Name</label>
            <input
              id="signin-name"
              type="text"
              placeholder="Alex Morgan"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="signin-email">Email</label>
            <input
              id="signin-email"
              type="email"
              placeholder="you@example.com"
              value={signInEmail}
              onChange={(e) => setSignInEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="auth-field-row">
            <div className="auth-field">
              <label htmlFor="signin-password">Password</label>
              <input
                id="signin-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Min. 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="signin-confirm-password">Confirm Password</label>
              <input
                id="signin-confirm-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Repeat password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                required
              />
            </div>
          </div>

          <div className="auth-field">
            <div className="auth-role-header">
              <span>Select Role</span>
              <button
                type="button"
                className="auth-link-btn auth-link-btn--small"
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? 'Hide passwords' : 'Show passwords'}
              </button>
            </div>
            <div className="auth-role-grid" role="radiogroup" aria-label="Role">
              {USER_ROLES.map((item) => (
                <button
                  key={item}
                  type="button"
                  role="radio"
                  aria-checked={role === item}
                  className={`auth-role-option ${role === item ? 'is-selected' : ''}`}
                  onClick={() => setRole(item)}
                >
                  <span className="auth-role-option__name">{item}</span>
                  <span className="auth-role-option__desc">
                    {ROLE_DESCRIPTIONS[item]}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <button type="submit" className="auth-submit-btn">
            Create Account
          </button>

          <p className="auth-card__footer">
            Already have an account?{' '}
            <button
              type="button"
              className="auth-link-btn"
              onClick={() => switchMode('login')}
            >
              Login here
            </button>
          </p>
        </form>
      )}
    </div>
  )
}
