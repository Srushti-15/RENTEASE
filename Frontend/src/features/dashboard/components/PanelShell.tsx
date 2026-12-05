import type { ReactNode } from 'react'
import { useAuth } from '../../../hooks/useAuth'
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

      <main className="panel-shell__content">{children}</main>
    </div>
  )
}
