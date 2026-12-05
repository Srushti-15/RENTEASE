import { PanelShell } from '../components/PanelShell'

export function TenantPanel({ onLogout }: { onLogout: () => void }) {
  return (
    <PanelShell
      panelTitle="Tenant Panel"
      panelSubtitle="View your active lease, rent payments, and maintenance tickets"
      accentColor="#7c3aed"
      onLogout={onLogout}
    >
      <div className="panel-grid">
        <div className="panel-card">
          <h2>Active Lease</h2>
          <p>View your rental agreement details, move-in dates, and renewal options.</p>
        </div>
        <div className="panel-card">
          <h2>Rent &amp; Receipts</h2>
          <p>Check upcoming rent due dates and download past payment receipts.</p>
        </div>
        <div className="panel-card">
          <h2>Maintenance</h2>
          <p>Submit repair requests and track updates from your property owner.</p>
        </div>
      </div>
    </PanelShell>
  )
}
