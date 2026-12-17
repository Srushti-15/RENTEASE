import { useEffect, useState, type ReactNode } from 'react'
import { useAuth } from '../../../hooks/useAuth'
import { fetchRolePanelInfo } from '../../auth/services/authService'
import './PanelShell.css'

interface PanelShellProps {
  panelTitle: string
  panelSubtitle: string
  accentColor: string
  onLogout: () => void
  children: ReactNode
}

export function PanelShell({
  panelTitle,
  panelSubtitle,
  accentColor,
  onLogout,
  children,
}: PanelShellProps) {
  const { user } = useAuth()
  const [verifiedMessage, setVerifiedMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!user) return
    let active = true
    fetchRolePanelInfo(user.role)
      .then((info) => {
        if (active) setVerifiedMessage(info.message)
      })
      .catch(() => {
        if (active) setVerifiedMessage(null)
      })
    return () => {
      active = false
    }
  }, [user])

  return (
    <div className="panel-shell">
      <header className="panel-shell__header">
        <div className="panel-shell__brand">
          <span
            className="panel-shell__logo"
            style={{ backgroundColor: accentColor }}
            aria-hidden="true"
          >
            RE
          </span>
          <div>
            <h1 className="panel-shell__title">{panelTitle}</h1>
            <p className="panel-shell__subtitle">{panelSubtitle}</p>
          </div>
        </div>

        {user && (
          <div className="panel-shell__user">
            <div className="panel-shell__user-info">
              <span className="panel-shell__user-name">{user.name}</span>
              <span className="panel-shell__user-email">{user.email}</span>
            </div>
            <span
              className="panel-shell__role-badge"
              style={{
                color: accentColor,
                borderColor: accentColor,
              }}
            >
              {user.role}
            </span>
            <button
              type="button"
              className="panel-shell__logout"
              onClick={onLogout}
            >
              Logout
            </button>
          </div>
        )}
      </header>

      <main className="panel-shell__content">
        {user && (
          <div
            className="panel-card"
            style={{ marginBottom: '16px', borderLeft: `4px solid ${accentColor}` }}
          >
            <h2>Account Profile (Saved in Database)</h2>
            <p>
              <strong>Name:</strong> {user.name} &nbsp;|&nbsp;{' '}
              <strong>Email:</strong> {user.email}
              {user.phone ? (
                <>
                  {' '}
                  &nbsp;|&nbsp; <strong>Phone:</strong> {user.phone}
                </>
              ) : null}
              {user.adminDepartment ? (
                <>
                  {' '}
                  &nbsp;|&nbsp; <strong>Department:</strong>{' '}
                  {user.adminDepartment}
                </>
              ) : null}
              {user.companyName ? (
                <>
                  {' '}
                  &nbsp;|&nbsp; <strong>Property/Company:</strong>{' '}
                  {user.companyName}
                </>
              ) : null}
              {user.occupation ? (
                <>
                  {' '}
                  &nbsp;|&nbsp; <strong>Occupation:</strong> {user.occupation}
                </>
              ) : null}
              {user.city ? (
                <>
                  {' '}
                  &nbsp;|&nbsp; <strong>City:</strong> {user.city}
                </>
              ) : null}
            </p>
            {verifiedMessage && (
              <p style={{ marginTop: '6px', color: accentColor, fontWeight: 600 }}>
                {verifiedMessage}
              </p>
            )}
          </div>
        )}

        {children}
      </main>
    </div>
  )
}
