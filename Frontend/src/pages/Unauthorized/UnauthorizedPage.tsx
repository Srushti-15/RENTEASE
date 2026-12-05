import { ROLE_ROUTE_MAP, type UserRole } from '../../features/auth/types'

interface UnauthorizedPageProps {
  userRole: UserRole
  onNavigate: (hash: string) => void
}

export function UnauthorizedPage({ userRole, onNavigate }: UnauthorizedPageProps) {
  return (
    <main
      style={{
        minHeight: '100svh',
        display: 'grid',
        placeItems: 'center',
        padding: '24px',
        background: '#f8fafc',
        color: '#0f172a',
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          maxWidth: '420px',
          width: '100%',
          padding: '28px',
          borderRadius: '16px',
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          boxShadow: '0 10px 30px rgba(15, 23, 42, 0.08)',
          textAlign: 'center',
        }}
      >
        <h1 style={{ margin: '0 0 8px', fontSize: '22px', fontWeight: 700 }}>
          Access Denied
        </h1>
        <p style={{ margin: '0 0 20px', fontSize: '14px', color: '#475569' }}>
          Your account role (<strong>{userRole}</strong>) does not have
          permission to open another role&apos;s panel.
        </p>
        <button
          type="button"
          onClick={() => onNavigate(ROLE_ROUTE_MAP[userRole])}
          style={{
            padding: '10px 18px',
            borderRadius: '10px',
            border: 'none',
            background: '#0f766e',
            color: '#ffffff',
            fontSize: '14px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Go to {userRole} Panel
        </button>
      </div>
    </main>
  )
}
