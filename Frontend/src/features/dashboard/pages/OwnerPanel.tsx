import { PanelShell } from '../components/PanelShell'

export function OwnerPanel({ onLogout }: { onLogout: () => void }) {
  return (
    <PanelShell
      panelTitle="Owner Panel"
      panelSubtitle="Manage your rental properties, listings, and tenant leases"
      accentColor="#0f766e"
      onLogout={onLogout}
    >
      <div className="panel-grid">
        <div className="panel-card">
          <h2>My Properties</h2>
          <p>Add, edit, and track occupancy across your listed bungalows and units.</p>
        </div>
        <div className="panel-card">
          <h2>Lease Requests</h2>
          <p>Review incoming tenant applications and manage active lease agreements.</p>
        </div>
        <div className="panel-card">
          <h2>Rent Collection</h2>
          <p>Track monthly rent payments, invoices, and maintenance requests.</p>
        </div>
      </div>
    </PanelShell>
  )
}
