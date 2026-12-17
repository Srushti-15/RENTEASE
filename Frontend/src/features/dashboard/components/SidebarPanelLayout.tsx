import type { ReactNode } from 'react'
import { useAuth } from '../../../hooks/useAuth'
import './SidebarPanelLayout.css'

export interface SidebarMenuItem {
  id: string
  label: string
}

interface SidebarPanelLayoutProps {
  panelTitle: string
  panelSubtitle: string
  accentColor: string
  menuItems: readonly SidebarMenuItem[]
  activeItem: string
  onSelectItem: (id: string) => void
  onLogout: () => void
  children: ReactNode
}

export function SidebarPanelLayout({
  panelTitle,
  panelSubtitle,
  accentColor,
  menuItems,
  activeItem,
  onSelectItem,
  onLogout,
  children,
}: SidebarPanelLayoutProps) {
  const { user } = useAuth()

  return (
    <div className="sidebar-layout">
      <aside className="sidebar-layout__aside" aria-label={`${panelTitle} menu`}>
        <div className="sidebar-layout__brand">
          <span
            className="sidebar-layout__logo"
            style={{ backgroundColor: accentColor }}
            aria-hidden="true"
          >
            RE
          </span>
          <div>
            <div className="sidebar-layout__brand-name">RentEase</div>
            <div className="sidebar-layout__brand-role">{panelTitle}</div>
          </div>
        </div>

        <nav className="sidebar-layout__nav">
          {menuItems.map((item) => {
            const isLogout = item.id === 'logout'
            const isActive = !isLogout && activeItem === item.id
            return (
              <button
                key={item.id}
                type="button"
                className={`sidebar-layout__nav-item ${
                  isActive ? 'is-active' : ''
                } ${isLogout ? 'is-logout' : ''}`}
                style={
                  isActive
                    ? {
                        backgroundColor: `${accentColor}14`,
                        color: accentColor,
                        borderColor: `${accentColor}40`,
                      }
                    : undefined
                }
                onClick={() => {
                  if (isLogout) {
                    onLogout()
                  } else {
                    onSelectItem(item.id)
                  }
                }}
              >
                {item.label}
              </button>
            )
          })}
        </nav>
      </aside>

      <div className="sidebar-layout__main">
        <header className="sidebar-layout__header">
          <div>
            <h1 className="sidebar-layout__title">{panelTitle}</h1>
            <p className="sidebar-layout__subtitle">{panelSubtitle}</p>
          </div>

          {user && (
            <div className="sidebar-layout__user">
              <div className="sidebar-layout__user-info">
                <span className="sidebar-layout__user-name">{user.name}</span>
                <span className="sidebar-layout__user-email">{user.email}</span>
              </div>
              <span
                className="sidebar-layout__role-badge"
                style={{ color: accentColor, borderColor: accentColor }}
              >
                {user.role}
              </span>
            </div>
          )}
        </header>

        <main className="sidebar-layout__content">{children}</main>
      </div>
    </div>
  )
}
