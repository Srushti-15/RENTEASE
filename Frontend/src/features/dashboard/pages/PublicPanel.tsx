import { PanelShell } from '../components/PanelShell'

export function PublicPanel({ onLogout }: { onLogout: () => void }) {
  return (
    <PanelShell
      panelTitle="Public Panel"
      panelSubtitle="Explore available rental properties and save your favorite homes"
      accentColor="#b45309"
      onLogout={onLogout}
    >
      <div className="panel-grid">
        <div className="panel-card">
          <h2>Browse Listings</h2>
          <p>Discover available bungalows, apartments, and family homes for rent.</p>
        </div>
        <div className="panel-card">
          <h2>Saved Properties</h2>
          <p>Keep track of shortlisted homes and compare monthly rental rates.</p>
        </div>
        <div className="panel-card">
          <h2>Schedule Visits</h2>
          <p>Request property tours and connect directly with verified owners.</p>
        </div>
      </div>
    </PanelShell>
  )
}
