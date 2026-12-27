import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { useAuth } from '../../../hooks/useAuth'
import {
  createAdminComplaint,
  createAdminPayment,
  createAdminReview,
  deleteAdminProperty,
  deleteAdminReview,
  deleteAdminUser,
  fetchAdminBookings,
  fetchAdminCommissions,
  fetchAdminComplaints,
  fetchAdminDashboard,
  fetchAdminNotifications,
  fetchAdminOwners,
  fetchAdminPayments,
  fetchAdminProperties,
  fetchAdminReviews,
  fetchAdminSettings,
  fetchAdminUsers,
  sendAdminNotification,
  updateAdminBookingStatus,
  updateAdminComplaint,
  updateAdminPaymentStatus,
  updateAdminReviewStatus,
  updateAdminSettings,
  updateAdminUserStatus,
  updateOwnerVerification,
  updatePropertyApproval,
} from '../../admin/services/adminService'
import type {
  AdminDashboardData,
  AdminPropertyItem,
  AdminUserItem,
  CommissionSummary,
  ComplaintItem,
  NotificationItem,
  PaymentItem,
  PlatformSettingsData,
  ReviewItem,
} from '../../admin/types'
import '../../admin/pages/AdminPanel.css'
import type { RentalRequestItem } from '../types'

type AdminTab =
  | 'dashboard'
  | 'users'
  | 'owner-verification'
  | 'properties'
  | 'bookings'
  | 'payments'
  | 'commissions'
  | 'reviews'
  | 'complaints'
  | 'reports'
  | 'notifications'
  | 'settings'

const ADMIN_MENU: Array<{ id: AdminTab; label: string; icon: string }> = [
  { id: 'dashboard', label: 'Dashboard', icon: '📊' },
  { id: 'users', label: 'User Management', icon: '👥' },
  { id: 'owner-verification', label: 'Owner Verification', icon: '✅' },
  { id: 'properties', label: 'Property Management', icon: '🏠' },
  { id: 'bookings', label: 'Booking Management', icon: '📅' },
  { id: 'payments', label: 'Payment Management', icon: '💳' },
  { id: 'commissions', label: 'Commission Management', icon: '💹' },
  { id: 'reviews', label: 'Review Management', icon: '⭐' },
  { id: 'complaints', label: 'Complaint Management', icon: '⚠️' },
  { id: 'reports', label: 'Reports & Analytics', icon: '📈' },
  { id: 'notifications', label: 'Notifications', icon: '🔔' },
  { id: 'settings', label: 'Settings', icon: '⚙️' },
]

function statusBadgeClass(status: string): string {
  const s = status.toUpperCase()
  if (
    s === 'APPROVED' ||
    s === 'ACTIVE' ||
    s === 'ACCEPTED' ||
    s === 'PAID' ||
    s === 'RESOLVED'
  ) {
    return 'admin-badge admin-badge--green'
  }
  if (s === 'REJECTED' || s === 'SUSPENDED' || s === 'FAILED' || s === 'HIDDEN') {
    return 'admin-badge admin-badge--red'
  }
  if (s === 'IN_REVIEW') {
    return 'admin-badge admin-badge--blue'
  }
  return 'admin-badge admin-badge--amber'
}

export function AdminPanel({ onLogout }: { onLogout: () => void }) {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const [dashboard, setDashboard] = useState<AdminDashboardData | null>(null)
  const [users, setUsers] = useState<AdminUserItem[]>([])
  const [owners, setOwners] = useState<AdminUserItem[]>([])
  const [properties, setProperties] = useState<AdminPropertyItem[]>([])
  const [bookings, setBookings] = useState<RentalRequestItem[]>([])
  const [payments, setPayments] = useState<PaymentItem[]>([])
  const [commissions, setCommissions] = useState<CommissionSummary | null>(null)
  const [reviews, setReviews] = useState<ReviewItem[]>([])
  const [complaints, setComplaints] = useState<ComplaintItem[]>([])
  const [notifications, setNotifications] = useState<NotificationItem[]>([])
  const [settings, setSettings] = useState<PlatformSettingsData | null>(null)

  // Filters
  const [userSearch, setUserSearch] = useState('')
  const [userRoleFilter, setUserRoleFilter] = useState('ALL')
  const [propertySearch, setPropertySearch] = useState('')

  // Forms
  const [payForm, setPayForm] = useState({
    propertyTitle: '',
    tenantName: '',
    ownerName: '',
    amount: '',
    paymentMethod: 'UPI',
    status: 'PAID' as 'PAID' | 'PENDING' | 'FAILED',
  })
  const [reviewForm, setReviewForm] = useState({
    propertyTitle: '',
    reviewerName: '',
    reviewerRole: 'Tenant',
    rating: '5',
    comment: '',
  })
  const [complaintForm, setComplaintForm] = useState({
    reporterName: '',
    reporterEmail: '',
    reporterRole: 'Tenant',
    subject: '',
    description: '',
  })
  const [complaintNotes, setComplaintNotes] = useState<Record<number, string>>({})
  const [notifForm, setNotifForm] = useState({
    title: '',
    message: '',
    targetAudience: 'ALL',
  })
  const [settingsForm, setSettingsForm] = useState({
    platformName: 'RentEase',
    supportEmail: 'support@rentease.com',
    commissionRate: '5',
    maintenanceMode: false,
    adminName: user?.name ?? 'RentEase Admin',
    adminPhone: user?.phone ?? '',
    adminDepartment: user?.adminDepartment ?? 'Platform Administration',
  })

  const loadTab = useCallback(async (tab: AdminTab) => {
    try {
      if (tab === 'dashboard' || tab === 'reports') {
        const [dash, u, p, b, pay] = await Promise.all([
          fetchAdminDashboard(),
          fetchAdminUsers(),
          fetchAdminProperties(),
          fetchAdminBookings(),
          fetchAdminPayments(),
        ])
        setDashboard(dash)
        setUsers(u)
        setProperties(p)
        setBookings(b)
        setPayments(pay)
      } else if (tab === 'users') {
        setUsers(await fetchAdminUsers())
      } else if (tab === 'owner-verification') {
        setOwners(await fetchAdminOwners())
      } else if (tab === 'properties') {
        setProperties(await fetchAdminProperties())
      } else if (tab === 'bookings') {
        setBookings(await fetchAdminBookings())
      } else if (tab === 'payments') {
        setPayments(await fetchAdminPayments())
      } else if (tab === 'commissions') {
        setCommissions(await fetchAdminCommissions())
      } else if (tab === 'reviews') {
        setReviews(await fetchAdminReviews())
      } else if (tab === 'complaints') {
        setComplaints(await fetchAdminComplaints())
      } else if (tab === 'notifications') {
        setNotifications(await fetchAdminNotifications())
      } else if (tab === 'settings') {
        const res = await fetchAdminSettings()
        setSettings(res.settings)
        setSettingsForm({
          platformName: res.settings.platformName,
          supportEmail: res.settings.supportEmail,
          commissionRate: String(res.settings.commissionRate),
          maintenanceMode: res.settings.maintenanceMode,
          adminName: res.admin.name,
          adminPhone: res.admin.phone ?? '',
          adminDepartment: res.admin.adminDepartment ?? '',
        })
      }
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load admin data.')
    }
  }, [])

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      void loadTab(activeTab)
    }, 0)
    return () => window.clearTimeout(timerId)
  }, [activeTab, loadTab])

  const activeTitle =
    ADMIN_MENU.find((m) => m.id === activeTab)?.label ?? 'Dashboard'

  const filteredUsers = users.filter((u) => {
    const matchesRole = userRoleFilter === 'ALL' || u.role === userRoleFilter
    const q = userSearch.trim().toLowerCase()
    const matchesSearch =
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.city ?? '').toLowerCase().includes(q)
    return matchesRole && matchesSearch
  })

  const filteredProperties = properties.filter((item) => {
    const q = propertySearch.trim().toLowerCase()
    if (!q) return true
    return (
      item.property.title.toLowerCase().includes(q) ||
      item.property.city.toLowerCase().includes(q) ||
      item.property.ownerName.toLowerCase().includes(q)
    )
  })

  const handleRecordPayment = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    try {
      const created = await createAdminPayment({
        ...payForm,
        amount: Number(payForm.amount),
      })
      setPayments((prev) => [created, ...prev])
      setPayForm({
        propertyTitle: '',
        tenantName: '',
        ownerName: '',
        amount: '',
        paymentMethod: 'UPI',
        status: 'PAID',
      })
      setSuccess('Payment record added.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to record payment.')
    }
  }

  const handleCreateReview = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    try {
      const created = await createAdminReview({
        ...reviewForm,
        rating: Number(reviewForm.rating),
      })
      setReviews((prev) => [created, ...prev])
      setReviewForm({
        propertyTitle: '',
        reviewerName: '',
        reviewerRole: 'Tenant',
        rating: '5',
        comment: '',
      })
      setSuccess('Review added.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to add review.')
    }
  }

  const handleCreateComplaint = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    try {
      const created = await createAdminComplaint(complaintForm)
      setComplaints((prev) => [created, ...prev])
      setComplaintForm({
        reporterName: '',
        reporterEmail: '',
        reporterRole: 'Tenant',
        subject: '',
        description: '',
      })
      setSuccess('Complaint logged.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to log complaint.')
    }
  }

  const handleSendNotification = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    try {
      const created = await sendAdminNotification(notifForm)
      setNotifications((prev) => [created, ...prev])
      setNotifForm({ title: '', message: '', targetAudience: 'ALL' })
      setSuccess('Notification sent.')
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to send notification.'
      )
    }
  }

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    try {
      const res = await updateAdminSettings({
        ...settingsForm,
        commissionRate: Number(settingsForm.commissionRate),
      })
      setSettings(res.settings)
      setSuccess('Settings and admin profile updated.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update settings.')
    }
  }

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar" aria-label="Admin Sidebar">
        <div className="admin-sidebar__brand">
          <span className="admin-sidebar__logo" aria-hidden="true">
            RE
          </span>
          <div>
            <div className="admin-sidebar__title">RentEase Admin</div>
            <div className="admin-sidebar__subtitle">Control Center</div>
          </div>
        </div>

        <nav className="admin-sidebar__nav">
          {ADMIN_MENU.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`admin-nav-btn ${
                activeTab === item.id ? 'is-active' : ''
              }`}
              onClick={() => {
                setActiveTab(item.id)
                setError(null)
                setSuccess(null)
              }}
            >
              <span aria-hidden="true">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}

          <button
            type="button"
            className="admin-nav-btn is-logout"
            onClick={onLogout}
          >
            <span aria-hidden="true">🚪</span>
            <span>Logout</span>
          </button>
        </nav>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div>
            <h1>{activeTitle}</h1>
            <p>
              Real-time platform management powered by Oracle XE
            </p>
          </div>
          <div className="admin-topbar__right">
            <button
              type="button"
              className="admin-btn"
              onClick={() => void loadTab(activeTab)}
            >
              Refresh Data
            </button>
            <span className="admin-pill">{user?.email ?? 'admin@gmail.com'}</span>
          </div>
        </header>

        <main className="admin-content">
          {error && (
            <div className="admin-banner admin-banner--error" role="alert">
              {error}
            </div>
          )}
          {success && (
            <div className="admin-banner admin-banner--success" role="status">
              {success}
            </div>
          )}

          {activeTab === 'dashboard' && dashboard && (
            <>
              <div className="admin-kpi-grid">
                <div className="admin-kpi-card">
                  <div className="admin-kpi-card__label">Total Users</div>
                  <div className="admin-kpi-card__value">{dashboard.totalUsers}</div>
                </div>
                <div className="admin-kpi-card">
                  <div className="admin-kpi-card__label">Total Owners</div>
                  <div className="admin-kpi-card__value">{dashboard.totalOwners}</div>
                </div>
                <div className="admin-kpi-card">
                  <div className="admin-kpi-card__label">Total Tenants</div>
                  <div className="admin-kpi-card__value">{dashboard.totalTenants}</div>
                </div>
                <div className="admin-kpi-card">
                  <div className="admin-kpi-card__label">Total Properties</div>
                  <div className="admin-kpi-card__value">{dashboard.totalProperties}</div>
                </div>
                <div className="admin-kpi-card">
                  <div className="admin-kpi-card__label">Pending Owner Verifications</div>
                  <div className="admin-kpi-card__value">{dashboard.pendingOwnerVerifications}</div>
                </div>
                <div className="admin-kpi-card">
                  <div className="admin-kpi-card__label">Total Bookings</div>
                  <div className="admin-kpi-card__value">{dashboard.totalBookings}</div>
                </div>
                <div className="admin-kpi-card">
                  <div className="admin-kpi-card__label">Active Bookings</div>
                  <div className="admin-kpi-card__value">{dashboard.activeBookings}</div>
                </div>
                <div className="admin-kpi-card">
                  <div className="admin-kpi-card__label">Completed / Closed Bookings</div>
                  <div className="admin-kpi-card__value">{dashboard.completedBookings}</div>
                </div>
                <div className="admin-kpi-card">
                  <div className="admin-kpi-card__label">Total Revenue</div>
                  <div className="admin-kpi-card__value">
                    ₹{dashboard.totalRevenue.toLocaleString()}
                  </div>
                </div>
                <div className="admin-kpi-card">
                  <div className="admin-kpi-card__label">Pending Payments</div>
                  <div className="admin-kpi-card__value">{dashboard.pendingPayments}</div>
                </div>
                <div className="admin-kpi-card">
                  <div className="admin-kpi-card__label">Total Complaints</div>
                  <div className="admin-kpi-card__value">{dashboard.totalComplaints}</div>
                </div>
              </div>

              <div className="admin-two-col">
                <section className="admin-card">
                  <div className="admin-card__head">
                    <h2>User &amp; Booking Distribution</h2>
                  </div>
                  <div className="admin-chart-bars">
                    {[
                      {
                        label: 'Owners',
                        count: dashboard.totalOwners,
                        total: Math.max(dashboard.totalUsers, 1),
                        color: '#0f766e',
                      },
                      {
                        label: 'Tenants',
                        count: dashboard.totalTenants,
                        total: Math.max(dashboard.totalUsers, 1),
                        color: '#7c3aed',
                      },
                      {
                        label: 'Active (Accepted) Bookings',
                        count: dashboard.activeBookings,
                        total: Math.max(dashboard.totalBookings, 1),
                        color: '#2563eb',
                      },
                      {
                        label: 'Pending Bookings',
                        count: dashboard.pendingBookings,
                        total: Math.max(dashboard.totalBookings, 1),
                        color: '#d97706',
                      },
                    ].map((row) => (
                      <div key={row.label}>
                        <div className="admin-chart-row__top">
                          <span>{row.label}</span>
                          <span>{row.count}</span>
                        </div>
                        <div className="admin-chart-track">
                          <div
                            className="admin-chart-fill"
                            style={{
                              width: `${Math.min(100, Math.round((row.count / row.total) * 100))}%`,
                              backgroundColor: row.color,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="admin-card">
                  <div className="admin-card__head">
                    <h2>Recent Activity</h2>
                  </div>
                  {dashboard.recentActivity.length === 0 ? (
                    <p style={{ color: '#64748b', fontSize: '13.5px' }}>
                      No recent activity recorded yet.
                    </p>
                  ) : (
                    <div className="admin-table-wrap">
                      <table className="admin-table">
                        <thead>
                          <tr>
                            <th>Event</th>
                            <th>Details</th>
                          </tr>
                        </thead>
                        <tbody>
                          {dashboard.recentActivity.map((act, idx) => (
                            <tr key={idx}>
                              <td>
                                <span className="admin-badge admin-badge--blue">
                                  {act.type}
                                </span>
                              </td>
                              <td>{act.detail}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              </div>

              <section className="admin-card">
                <div className="admin-card__head">
                  <h2>Recent Bookings</h2>
                </div>
                {dashboard.recentBookings.length === 0 ? (
                  <p style={{ color: '#64748b', fontSize: '13.5px' }}>
                    No bookings submitted yet.
                  </p>
                ) : (
                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Property</th>
                          <th>Tenant</th>
                          <th>Owner</th>
                          <th>Rent</th>
                          <th>Move-in</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {dashboard.recentBookings.map((b) => (
                          <tr key={b.id}>
                            <td>{b.propertyTitle}</td>
                            <td>{b.tenantName}</td>
                            <td>{b.ownerName}</td>
                            <td>₹{b.rentAmount.toLocaleString()}</td>
                            <td>{b.moveInDate}</td>
                            <td>
                              <span className={statusBadgeClass(b.status)}>
                                {b.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          )}

          {activeTab === 'users' && (
            <section className="admin-card">
              <div className="admin-toolbar">
                <input
                  type="search"
                  className="admin-input"
                  placeholder="Search by name, email, or city..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                />
                <select
                  className="admin-select"
                  value={userRoleFilter}
                  onChange={(e) => setUserRoleFilter(e.target.value)}
                >
                  <option value="ALL">All Roles</option>
                  <option value="Owner">Owners</option>
                  <option value="Tenant">Tenants</option>
                  <option value="Public">Public</option>
                </select>
              </div>

              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Phone</th>
                      <th>City</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((u) => (
                      <tr key={u.id}>
                        <td>{u.name}</td>
                        <td>{u.email}</td>
                        <td>{u.role}</td>
                        <td>{u.phone || '—'}</td>
                        <td>{u.city || '—'}</td>
                        <td>
                          <span className={statusBadgeClass(u.accountStatus)}>
                            {u.accountStatus}
                          </span>
                        </td>
                        <td>
                          <div className="admin-actions-row">
                            <button
                              type="button"
                              className="admin-btn"
                              onClick={() => {
                                const next =
                                  u.accountStatus === 'ACTIVE'
                                    ? 'SUSPENDED'
                                    : 'ACTIVE'
                                void updateAdminUserStatus(u.id, next).then(
                                  (updated) => {
                                    setUsers((prev) =>
                                      prev.map((x) =>
                                        x.id === updated.id ? updated : x
                                      )
                                    )
                                    setSuccess(
                                      `${updated.name} marked as ${next}.`
                                    )
                                  }
                                )
                              }}
                            >
                              {u.accountStatus === 'ACTIVE'
                                ? 'Suspend'
                                : 'Activate'}
                            </button>
                            <button
                              type="button"
                              className="admin-btn admin-btn--danger"
                              onClick={() => {
                                void deleteAdminUser(u.id).then(() => {
                                  setUsers((prev) =>
                                    prev.filter((x) => x.id !== u.id)
                                  )
                                  setSuccess(`Removed user ${u.email}.`)
                                })
                              }}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {activeTab === 'owner-verification' && (
            <section className="admin-card">
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Owner Name</th>
                      <th>Email &amp; Phone</th>
                      <th>Company / Property</th>
                      <th>Location Details</th>
                      <th>Profile</th>
                      <th>Verification</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {owners.map((owner) => (
                      <tr key={owner.id}>
                        <td>{owner.name}</td>
                        <td>
                          {owner.email}
                          <br />
                          <small>{owner.phone || 'No phone'}</small>
                        </td>
                        <td>{owner.companyName || '—'}</td>
                        <td>
                          {owner.address || '—'}
                          {owner.city ? `, ${owner.city}` : ''}
                          {owner.state ? `, ${owner.state}` : ''}
                        </td>
                        <td>
                          <span
                            className={statusBadgeClass(
                              owner.profileCompleted ? 'APPROVED' : 'PENDING'
                            )}
                          >
                            {owner.profileCompleted ? 'COMPLETE' : 'INCOMPLETE'}
                          </span>
                        </td>
                        <td>
                          <span
                            className={statusBadgeClass(
                              owner.verificationStatus
                            )}
                          >
                            {owner.verificationStatus}
                          </span>
                        </td>
                        <td>
                          <div className="admin-actions-row">
                            <button
                              type="button"
                              className="admin-btn admin-btn--success"
                              onClick={() =>
                                void updateOwnerVerification(
                                  owner.id,
                                  'APPROVED'
                                ).then((updated) => {
                                  setOwners((prev) =>
                                    prev.map((x) =>
                                      x.id === updated.id ? updated : x
                                    )
                                  )
                                  setSuccess(`Approved owner ${updated.name}.`)
                                })
                              }
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              className="admin-btn admin-btn--danger"
                              onClick={() =>
                                void updateOwnerVerification(
                                  owner.id,
                                  'REJECTED'
                                ).then((updated) => {
                                  setOwners((prev) =>
                                    prev.map((x) =>
                                      x.id === updated.id ? updated : x
                                    )
                                  )
                                  setSuccess(`Rejected owner ${updated.name}.`)
                                })
                              }
                            >
                              Reject
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {activeTab === 'properties' && (
            <section className="admin-card">
              <div className="admin-toolbar">
                <input
                  type="search"
                  className="admin-input"
                  placeholder="Search properties by title, city, or owner..."
                  value={propertySearch}
                  onChange={(e) => setPropertySearch(e.target.value)}
                />
              </div>

              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Property</th>
                      <th>Type &amp; Specs</th>
                      <th>Location</th>
                      <th>Rent</th>
                      <th>Owner</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProperties.map(({ property, approvalStatus }) => (
                      <tr key={property.id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            {property.images[0] && (
                              <img
                                src={property.images[0]}
                                alt={property.title}
                                style={{
                                  width: '48px',
                                  height: '36px',
                                  objectFit: 'cover',
                                  borderRadius: '6px',
                                }}
                              />
                            )}
                            <strong>{property.title}</strong>
                          </div>
                        </td>
                        <td>
                          {property.propertyType} ({property.bedrooms}B /{' '}
                          {property.bathrooms}Ba)
                        </td>
                        <td>
                          {property.location}, {property.city}
                        </td>
                        <td>₹{property.rentAmount.toLocaleString()}/mo</td>
                        <td>{property.ownerName}</td>
                        <td>
                          <span className={statusBadgeClass(approvalStatus)}>
                            {approvalStatus}
                          </span>
                        </td>
                        <td>
                          <div className="admin-actions-row">
                            <button
                              type="button"
                              className="admin-btn admin-btn--success"
                              onClick={() =>
                                void updatePropertyApproval(
                                  property.id,
                                  'APPROVED'
                                ).then((updated) => {
                                  setProperties((prev) =>
                                    prev.map((x) =>
                                      x.property.id === updated.property.id
                                        ? updated
                                        : x
                                    )
                                  )
                                  setSuccess(
                                    `Approved "${updated.property.title}".`
                                  )
                                })
                              }
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              className="admin-btn"
                              onClick={() =>
                                void updatePropertyApproval(
                                  property.id,
                                  'REJECTED'
                                ).then((updated) => {
                                  setProperties((prev) =>
                                    prev.map((x) =>
                                      x.property.id === updated.property.id
                                        ? updated
                                        : x
                                    )
                                  )
                                  setSuccess(
                                    `Rejected "${updated.property.title}".`
                                  )
                                })
                              }
                            >
                              Reject
                            </button>
                            <button
                              type="button"
                              className="admin-btn admin-btn--danger"
                              onClick={() =>
                                void deleteAdminProperty(property.id).then(
                                  () => {
                                    setProperties((prev) =>
                                      prev.filter(
                                        (x) => x.property.id !== property.id
                                      )
                                    )
                                    setSuccess(
                                      `Removed "${property.title}".`
                                    )
                                  }
                                )
                              }
                            >
                              Remove
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {activeTab === 'bookings' && (
            <section className="admin-card">
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Property</th>
                      <th>Tenant</th>
                      <th>Owner</th>
                      <th>Rent</th>
                      <th>Move-in</th>
                      <th>Status</th>
                      <th>Update</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((b) => (
                      <tr key={b.id}>
                        <td>#{b.id}</td>
                        <td>
                          {b.propertyTitle} ({b.propertyCity})
                        </td>
                        <td>
                          {b.tenantName}
                          <br />
                          <small>{b.tenantEmail}</small>
                        </td>
                        <td>{b.ownerName}</td>
                        <td>₹{b.rentAmount.toLocaleString()}</td>
                        <td>{b.moveInDate}</td>
                        <td>
                          <span className={statusBadgeClass(b.status)}>
                            {b.status}
                          </span>
                        </td>
                        <td>
                          <div className="admin-actions-row">
                            <button
                              type="button"
                              className="admin-btn admin-btn--success"
                              onClick={() =>
                                void updateAdminBookingStatus(
                                  b.id,
                                  'ACCEPTED'
                                ).then((updated) => {
                                  setBookings((prev) =>
                                    prev.map((x) =>
                                      x.id === updated.id ? updated : x
                                    )
                                  )
                                })
                              }
                            >
                              Accept
                            </button>
                            <button
                              type="button"
                              className="admin-btn admin-btn--danger"
                              onClick={() =>
                                void updateAdminBookingStatus(
                                  b.id,
                                  'REJECTED'
                                ).then((updated) => {
                                  setBookings((prev) =>
                                    prev.map((x) =>
                                      x.id === updated.id ? updated : x
                                    )
                                  )
                                })
                              }
                            >
                              Reject
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {activeTab === 'payments' && (
            <>
              <section className="admin-card">
                <div className="admin-card__head">
                  <h2>Record Payment Transaction</h2>
                </div>
                <form onSubmit={handleRecordPayment}>
                  <div className="admin-form-grid">
                    <div className="admin-form-field">
                      <label>Property Title</label>
                      <input
                        className="admin-input"
                        value={payForm.propertyTitle}
                        onChange={(e) =>
                          setPayForm({ ...payForm, propertyTitle: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="admin-form-field">
                      <label>Tenant Name</label>
                      <input
                        className="admin-input"
                        value={payForm.tenantName}
                        onChange={(e) =>
                          setPayForm({ ...payForm, tenantName: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="admin-form-field">
                      <label>Owner Name</label>
                      <input
                        className="admin-input"
                        value={payForm.ownerName}
                        onChange={(e) =>
                          setPayForm({ ...payForm, ownerName: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="admin-form-field">
                      <label>Amount (₹)</label>
                      <input
                        type="number"
                        className="admin-input"
                        value={payForm.amount}
                        onChange={(e) =>
                          setPayForm({ ...payForm, amount: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="admin-form-field">
                      <label>Method</label>
                      <select
                        className="admin-select"
                        value={payForm.paymentMethod}
                        onChange={(e) =>
                          setPayForm({ ...payForm, paymentMethod: e.target.value })
                        }
                      >
                        <option value="UPI">UPI</option>
                        <option value="Card">Card</option>
                        <option value="Bank Transfer">Bank Transfer</option>
                      </select>
                    </div>
                    <div className="admin-form-field">
                      <label>Status</label>
                      <select
                        className="admin-select"
                        value={payForm.status}
                        onChange={(e) =>
                          setPayForm({
                            ...payForm,
                            status: e.target.value as 'PAID' | 'PENDING' | 'FAILED',
                          })
                        }
                      >
                        <option value="PAID">PAID</option>
                        <option value="PENDING">PENDING</option>
                        <option value="FAILED">FAILED</option>
                      </select>
                    </div>
                  </div>
                  <button type="submit" className="admin-btn admin-btn--primary">
                    Record Payment
                  </button>
                </form>
              </section>

              <section className="admin-card">
                <div className="admin-card__head">
                  <h2>Transaction History</h2>
                </div>
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Ref</th>
                        <th>Property</th>
                        <th>Tenant</th>
                        <th>Owner</th>
                        <th>Amount</th>
                        <th>Method</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {payments.map((p) => (
                        <tr key={p.id}>
                          <td>{p.transactionRef}</td>
                          <td>{p.propertyTitle}</td>
                          <td>{p.tenantName}</td>
                          <td>{p.ownerName}</td>
                          <td>₹{p.amount.toLocaleString()}</td>
                          <td>{p.paymentMethod}</td>
                          <td>
                            <span className={statusBadgeClass(p.status)}>
                              {p.status}
                            </span>
                          </td>
                          <td>
                            {p.status !== 'PAID' && (
                              <button
                                type="button"
                                className="admin-btn admin-btn--success"
                                onClick={() =>
                                  void updateAdminPaymentStatus(p.id, 'PAID').then(
                                    (updated) =>
                                      setPayments((prev) =>
                                        prev.map((x) =>
                                          x.id === updated.id ? updated : x
                                        )
                                      )
                                  )
                                }
                              >
                                Mark Paid
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {activeTab === 'commissions' && commissions && (
            <>
              <div className="admin-kpi-grid">
                <div className="admin-kpi-card">
                  <div className="admin-kpi-card__label">Platform Commission Rate</div>
                  <div className="admin-kpi-card__value">
                    {commissions.commissionRate}%
                  </div>
                </div>
                <div className="admin-kpi-card">
                  <div className="admin-kpi-card__label">Total Paid Volume</div>
                  <div className="admin-kpi-card__value">
                    ₹{commissions.totalVolume.toLocaleString()}
                  </div>
                </div>
                <div className="admin-kpi-card">
                  <div className="admin-kpi-card__label">Total Commission Earnings</div>
                  <div className="admin-kpi-card__value">
                    ₹{commissions.totalEarnings.toLocaleString()}
                  </div>
                </div>
              </div>

              <section className="admin-card">
                <div className="admin-card__head">
                  <h2>Commission Breakdown</h2>
                </div>
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Ref</th>
                        <th>Property</th>
                        <th>Rent Paid</th>
                        <th>Commission Earned</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {commissions.records.map((r) => (
                        <tr key={r.id}>
                          <td>{r.transactionRef}</td>
                          <td>{r.propertyTitle}</td>
                          <td>₹{r.amount.toLocaleString()}</td>
                          <td>₹{r.commissionAmount.toLocaleString()}</td>
                          <td>
                            <span className={statusBadgeClass(r.status)}>
                              {r.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {activeTab === 'reviews' && (
            <>
              <section className="admin-card">
                <div className="admin-card__head">
                  <h2>Add / Log Property Review</h2>
                </div>
                <form onSubmit={handleCreateReview}>
                  <div className="admin-form-grid">
                    <div className="admin-form-field">
                      <label>Property Title</label>
                      <input
                        className="admin-input"
                        value={reviewForm.propertyTitle}
                        onChange={(e) =>
                          setReviewForm({
                            ...reviewForm,
                            propertyTitle: e.target.value,
                          })
                        }
                        required
                      />
                    </div>
                    <div className="admin-form-field">
                      <label>Reviewer Name</label>
                      <input
                        className="admin-input"
                        value={reviewForm.reviewerName}
                        onChange={(e) =>
                          setReviewForm({
                            ...reviewForm,
                            reviewerName: e.target.value,
                          })
                        }
                        required
                      />
                    </div>
                    <div className="admin-form-field">
                      <label>Rating (1-5)</label>
                      <select
                        className="admin-select"
                        value={reviewForm.rating}
                        onChange={(e) =>
                          setReviewForm({ ...reviewForm, rating: e.target.value })
                        }
                      >
                        <option value="5">5 Stars</option>
                        <option value="4">4 Stars</option>
                        <option value="3">3 Stars</option>
                        <option value="2">2 Stars</option>
                        <option value="1">1 Star</option>
                      </select>
                    </div>
                    <div className="admin-form-field">
                      <label>Comment</label>
                      <input
                        className="admin-input"
                        value={reviewForm.comment}
                        onChange={(e) =>
                          setReviewForm({ ...reviewForm, comment: e.target.value })
                        }
                        required
                      />
                    </div>
                  </div>
                  <button type="submit" className="admin-btn admin-btn--primary">
                    Add Review
                  </button>
                </form>
              </section>

              <section className="admin-card">
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Property</th>
                        <th>Reviewer</th>
                        <th>Rating</th>
                        <th>Comment</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reviews.map((rev) => (
                        <tr key={rev.id}>
                          <td>{rev.propertyTitle}</td>
                          <td>{rev.reviewerName}</td>
                          <td>{'★'.repeat(rev.rating)}</td>
                          <td>{rev.comment}</td>
                          <td>
                            <span className={statusBadgeClass(rev.status)}>
                              {rev.status}
                            </span>
                          </td>
                          <td>
                            <div className="admin-actions-row">
                              <button
                                type="button"
                                className="admin-btn"
                                onClick={() => {
                                  const next =
                                    rev.status === 'APPROVED'
                                      ? 'HIDDEN'
                                      : 'APPROVED'
                                  void updateAdminReviewStatus(rev.id, next).then(
                                    (updated) =>
                                      setReviews((prev) =>
                                        prev.map((x) =>
                                          x.id === updated.id ? updated : x
                                        )
                                      )
                                  )
                                }}
                              >
                                {rev.status === 'APPROVED' ? 'Hide' : 'Approve'}
                              </button>
                              <button
                                type="button"
                                className="admin-btn admin-btn--danger"
                                onClick={() =>
                                  void deleteAdminReview(rev.id).then(() =>
                                    setReviews((prev) =>
                                      prev.filter((x) => x.id !== rev.id)
                                    )
                                  )
                                }
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {activeTab === 'complaints' && (
            <>
              <section className="admin-card">
                <div className="admin-card__head">
                  <h2>Log New Complaint</h2>
                </div>
                <form onSubmit={handleCreateComplaint}>
                  <div className="admin-form-grid">
                    <div className="admin-form-field">
                      <label>Reporter Name</label>
                      <input
                        className="admin-input"
                        value={complaintForm.reporterName}
                        onChange={(e) =>
                          setComplaintForm({
                            ...complaintForm,
                            reporterName: e.target.value,
                          })
                        }
                        required
                      />
                    </div>
                    <div className="admin-form-field">
                      <label>Reporter Email</label>
                      <input
                        className="admin-input"
                        value={complaintForm.reporterEmail}
                        onChange={(e) =>
                          setComplaintForm({
                            ...complaintForm,
                            reporterEmail: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="admin-form-field">
                      <label>Role</label>
                      <select
                        className="admin-select"
                        value={complaintForm.reporterRole}
                        onChange={(e) =>
                          setComplaintForm({
                            ...complaintForm,
                            reporterRole: e.target.value,
                          })
                        }
                      >
                        <option value="Tenant">Tenant</option>
                        <option value="Owner">Owner</option>
                      </select>
                    </div>
                    <div className="admin-form-field">
                      <label>Subject</label>
                      <input
                        className="admin-input"
                        value={complaintForm.subject}
                        onChange={(e) =>
                          setComplaintForm({
                            ...complaintForm,
                            subject: e.target.value,
                          })
                        }
                        required
                      />
                    </div>
                  </div>
                  <div className="admin-form-field" style={{ marginBottom: '12px' }}>
                    <label>Description</label>
                    <textarea
                      rows={2}
                      className="admin-textarea"
                      value={complaintForm.description}
                      onChange={(e) =>
                        setComplaintForm({
                          ...complaintForm,
                          description: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                  <button type="submit" className="admin-btn admin-btn--primary">
                    Submit Complaint
                  </button>
                </form>
              </section>

              <section className="admin-card">
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Reporter</th>
                        <th>Subject &amp; Description</th>
                        <th>Status</th>
                        <th>Resolution Note &amp; Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {complaints.map((c) => (
                        <tr key={c.id}>
                          <td>
                            {c.reporterName} ({c.reporterRole})
                            <br />
                            <small>{c.reporterEmail}</small>
                          </td>
                          <td>
                            <strong>{c.subject}</strong>
                            <br />
                            <small>{c.description}</small>
                          </td>
                          <td>
                            <span className={statusBadgeClass(c.status)}>
                              {c.status}
                            </span>
                          </td>
                          <td>
                            <div className="admin-actions-row">
                              <input
                                type="text"
                                className="admin-input"
                                placeholder="Admin resolution note..."
                                value={
                                  complaintNotes[c.id] ?? c.adminNote ?? ''
                                }
                                onChange={(e) =>
                                  setComplaintNotes((prev) => ({
                                    ...prev,
                                    [c.id]: e.target.value,
                                  }))
                                }
                              />
                              <button
                                type="button"
                                className="admin-btn admin-btn--success"
                                onClick={() =>
                                  void updateAdminComplaint(c.id, {
                                    status: 'RESOLVED',
                                    adminNote:
                                      complaintNotes[c.id] ?? c.adminNote ?? '',
                                  }).then((updated) => {
                                    setComplaints((prev) =>
                                      prev.map((x) =>
                                        x.id === updated.id ? updated : x
                                      )
                                    )
                                    setSuccess(
                                      `Complaint #${updated.id} marked resolved.`
                                    )
                                  })
                                }
                              >
                                Resolve
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {activeTab === 'reports' && dashboard && (
            <div className="admin-two-col">
              <section className="admin-card">
                <div className="admin-card__head">
                  <h2>User &amp; Property Analytics</h2>
                </div>
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <tbody>
                      <tr>
                        <td>Registered Owners</td>
                        <td><strong>{dashboard.totalOwners}</strong></td>
                      </tr>
                      <tr>
                        <td>Registered Tenants</td>
                        <td><strong>{dashboard.totalTenants}</strong></td>
                      </tr>
                      <tr>
                        <td>Public Users</td>
                        <td><strong>{dashboard.totalPublic}</strong></td>
                      </tr>
                      <tr>
                        <td>Total Listed Properties</td>
                        <td><strong>{dashboard.totalProperties}</strong></td>
                      </tr>
                      <tr>
                        <td>Pending Owner Verifications</td>
                        <td><strong>{dashboard.pendingOwnerVerifications}</strong></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="admin-card">
                <div className="admin-card__head">
                  <h2>Booking &amp; Financial Analytics</h2>
                </div>
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <tbody>
                      <tr>
                        <td>Total Bookings</td>
                        <td><strong>{dashboard.totalBookings}</strong></td>
                      </tr>
                      <tr>
                        <td>Accepted (Active) Bookings</td>
                        <td><strong>{dashboard.activeBookings}</strong></td>
                      </tr>
                      <tr>
                        <td>Pending Bookings</td>
                        <td><strong>{dashboard.pendingBookings}</strong></td>
                      </tr>
                      <tr>
                        <td>Total Paid Revenue</td>
                        <td>
                          <strong>₹{dashboard.totalRevenue.toLocaleString()}</strong>
                        </td>
                      </tr>
                      <tr>
                        <td>Platform Commission Earned</td>
                        <td>
                          <strong>
                            ₹{dashboard.totalCommission.toLocaleString()}
                          </strong>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          )}

          {activeTab === 'notifications' && (
            <>
              <section className="admin-card">
                <div className="admin-card__head">
                  <h2>Send Notification</h2>
                </div>
                <form onSubmit={handleSendNotification}>
                  <div className="admin-form-grid">
                    <div className="admin-form-field">
                      <label>Title</label>
                      <input
                        className="admin-input"
                        placeholder="e.g. Scheduled Maintenance Notice"
                        value={notifForm.title}
                        onChange={(e) =>
                          setNotifForm({ ...notifForm, title: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="admin-form-field">
                      <label>Target Audience</label>
                      <select
                        className="admin-select"
                        value={notifForm.targetAudience}
                        onChange={(e) =>
                          setNotifForm({
                            ...notifForm,
                            targetAudience: e.target.value,
                          })
                        }
                      >
                        <option value="ALL">All Users</option>
                        <option value="OWNERS">Owners</option>
                        <option value="TENANTS">Tenants</option>
                      </select>
                    </div>
                  </div>
                  <div className="admin-form-field" style={{ marginBottom: '12px' }}>
                    <label>Message</label>
                    <textarea
                      rows={3}
                      className="admin-textarea"
                      value={notifForm.message}
                      onChange={(e) =>
                        setNotifForm({ ...notifForm, message: e.target.value })
                      }
                      required
                    />
                  </div>
                  <button type="submit" className="admin-btn admin-btn--primary">
                    Send Notification
                  </button>
                </form>
              </section>

              <section className="admin-card">
                <div className="admin-card__head">
                  <h2>Sent Notifications</h2>
                </div>
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Audience</th>
                        <th>Message</th>
                        <th>Sent By</th>
                      </tr>
                    </thead>
                    <tbody>
                      {notifications.map((n) => (
                        <tr key={n.id}>
                          <td><strong>{n.title}</strong></td>
                          <td>
                            <span className="admin-badge admin-badge--blue">
                              {n.targetAudience}
                            </span>
                          </td>
                          <td>{n.message}</td>
                          <td>{n.sentBy}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {activeTab === 'settings' && (
            <section className="admin-card">
              <div className="admin-card__head">
                <h2>Admin Profile &amp; Application Settings</h2>
              </div>
              <form onSubmit={handleSaveSettings}>
                <div className="admin-form-grid">
                  <div className="admin-form-field">
                    <label>Platform Name</label>
                    <input
                      className="admin-input"
                      value={settingsForm.platformName}
                      onChange={(e) =>
                        setSettingsForm({
                          ...settingsForm,
                          platformName: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                  <div className="admin-form-field">
                    <label>Support Email</label>
                    <input
                      type="email"
                      className="admin-input"
                      value={settingsForm.supportEmail}
                      onChange={(e) =>
                        setSettingsForm({
                          ...settingsForm,
                          supportEmail: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                  <div className="admin-form-field">
                    <label>Commission Rate (%)</label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      className="admin-input"
                      value={settingsForm.commissionRate}
                      onChange={(e) =>
                        setSettingsForm({
                          ...settingsForm,
                          commissionRate: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                  <div className="admin-form-field">
                    <label>Admin Name</label>
                    <input
                      className="admin-input"
                      value={settingsForm.adminName}
                      onChange={(e) =>
                        setSettingsForm({
                          ...settingsForm,
                          adminName: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                  <div className="admin-form-field">
                    <label>Admin Phone</label>
                    <input
                      className="admin-input"
                      value={settingsForm.adminPhone}
                      onChange={(e) =>
                        setSettingsForm({
                          ...settingsForm,
                          adminPhone: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="admin-form-field">
                    <label>Admin Department</label>
                    <input
                      className="admin-input"
                      value={settingsForm.adminDepartment}
                      onChange={(e) =>
                        setSettingsForm({
                          ...settingsForm,
                          adminDepartment: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <label
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '13.5px',
                    fontWeight: 600,
                    marginBottom: '16px',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={settingsForm.maintenanceMode}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        maintenanceMode: e.target.checked,
                      })
                    }
                  />
                  Maintenance Mode {settings?.maintenanceMode ? '(Active)' : ''}
                </label>

                <div>
                  <button type="submit" className="admin-btn admin-btn--primary">
                    Save Settings
                  </button>
                </div>
              </form>
            </section>
          )}
        </main>
      </div>
    </div>
  )
}
