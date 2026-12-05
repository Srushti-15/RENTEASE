import { PanelShell } from '../components/PanelShell'

export function AdminPanel({ onLogout }: { onLogout: () => void }) {
  return (
    <PanelShell
      panelTitle="Admin Panel"
      panelSubtitle="Platform administration, user verification, and system oversight"
      accentColor="#1d4ed8"
      onLogout={onLogout}
    >
      <div className="panel-grid">
        <div className="panel-card">
          <h2>User Management</h2>
          <p>Review registered owners, tenants, and public accounts across RentEase.</p>
        </div>
        <div className="panel-card">
          <h2>Property Approvals</h2>
          <p>Verify and moderate newly submitted rental property listings.</p>
        </div>
        <div className="panel-card">
          <h2>System Reports</h2>
          <p>Monitor platform activity, compliance logs, and support escalations.</p>
        </div>
      </div>
    </PanelShell>
  )
}
