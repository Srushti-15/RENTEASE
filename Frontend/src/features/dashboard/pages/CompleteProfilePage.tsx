import { ProfileSection } from '../components/ProfileSection'

interface CompleteProfilePageProps {
  accentColor: string
  roleLabel: string
  onLogout: () => void
}

export function CompleteProfilePage({
  accentColor,
  roleLabel,
  onLogout,
}: CompleteProfilePageProps) {
  return (
    <div
      style={{
        minHeight: '100svh',
        width: '100%',
        background: '#f8fafc',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '16px 28px',
          background: '#ffffff',
          borderBottom: '1px solid #e2e8f0',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '11px' }}>
          <span
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              backgroundColor: accentColor,
              color: '#ffffff',
              fontWeight: 700,
              fontSize: '14px',
              display: 'grid',
              placeItems: 'center',
            }}
            aria-hidden="true"
          >
            RE
          </span>
          <div>
            <div style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>
              RentEase
            </div>
            <div style={{ fontSize: '12px', color: '#64748b' }}>
              {roleLabel} Profile Setup
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          style={{
            padding: '8px 14px',
            borderRadius: '8px',
            border: '1px solid #cbd5e1',
            background: '#ffffff',
            color: '#0f172a',
            fontSize: '13px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Logout
        </button>
      </header>

      <main
        style={{
          flex: 1,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'flex-start',
          padding: '32px 16px',
        }}
      >
        <ProfileSection mode="onboarding" accentColor={accentColor} />
      </main>
    </div>
  )
}
