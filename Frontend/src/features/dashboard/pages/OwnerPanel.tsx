import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { useAuth } from '../../../hooks/useAuth'
import { ManagePropertySection } from '../components/ManagePropertySection'
import { ProfileSection } from '../components/ProfileSection'
import {
  SidebarPanelLayout,
  type SidebarMenuItem,
} from '../components/SidebarPanelLayout'
import {
  createProperty,
  fetchOwnerRentalRequests,
  updateRentalRequestStatus,
} from '../services/propertyService'
import {
  FACILITY_OPTIONS,
  FURNISHING_OPTIONS,
  PROPERTY_TYPES,
  type RentalRequestItem,
} from '../types'
import { CompleteProfilePage } from './CompleteProfilePage'
import './OwnerPanel.css'

const OWNER_MENU_ITEMS: readonly SidebarMenuItem[] = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'profile', label: 'Profile' },
  { id: 'add-property', label: 'Add Property' },
  { id: 'manage-property', label: 'Manage Property' },
  { id: 'rental-requests', label: 'Rental Requests' },
  { id: 'tenants', label: 'Tenants' },
  { id: 'logout', label: 'Logout' },
] as const

interface PropertyDraft {
  title: string
  propertyType: string
  location: string
  city: string
  rentAmount: string
  securityDeposit: string
  bedrooms: string
  bathrooms: string
  areaSqft: string
  furnishing: string
  facilities: string[]
  description: string
  images: string[]
}

const EMPTY_DRAFT: PropertyDraft = {
  title: '',
  propertyType: PROPERTY_TYPES[0],
  location: '',
  city: '',
  rentAmount: '',
  securityDeposit: '',
  bedrooms: '2',
  bathrooms: '2',
  areaSqft: '',
  furnishing: FURNISHING_OPTIONS[0],
  facilities: [],
  description: '',
  images: [],
}

function loadDraft(storageKey: string): PropertyDraft {
  try {
    const raw = localStorage.getItem(storageKey)
    if (!raw) return EMPTY_DRAFT
    return { ...EMPTY_DRAFT, ...(JSON.parse(raw) as Partial<PropertyDraft>) }
  } catch {
    return EMPTY_DRAFT
  }
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result ?? ''))
    reader.onerror = () => reject(new Error(`Failed to read ${file.name}`))
    reader.readAsDataURL(file)
  })
}

export function OwnerPanel({ onLogout }: { onLogout: () => void }) {
  const { user } = useAuth()
  const draftKey = `rentease_owner_property_draft_${user?.id ?? 'guest'}`

  const [activeTab, setActiveTab] = useState<string>('dashboard')
  const [form, setForm] = useState<PropertyDraft>(() => loadDraft(draftKey))
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [rentalRequests, setRentalRequests] = useState<RentalRequestItem[]>([])
  const [updatingRequestId, setUpdatingRequestId] = useState<number | null>(null)

  useEffect(() => {
    if (activeTab !== 'rental-requests') return
    let active = true

    const syncRequests = () => {
      fetchOwnerRentalRequests()
        .then((data) => {
          if (active) {
            setRentalRequests(data)
            setError(null)
          }
        })
        .catch((err) => {
          if (active) {
            setError(
              err instanceof Error
                ? err.message
                : 'Unable to load rental requests.'
            )
          }
        })
    }

    syncRequests()
    const intervalId = window.setInterval(syncRequests, 5000)
    return () => {
      active = false
      window.clearInterval(intervalId)
    }
  }, [activeTab])

  const handleRequestAction = async (
    requestId: number,
    status: 'ACCEPTED' | 'REJECTED'
  ) => {
    setError(null)
    setSuccess(null)
    setUpdatingRequestId(requestId)
    try {
      const updated = await updateRentalRequestStatus(requestId, status)
      setRentalRequests((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      )
      setSuccess(
        `Rental request from ${updated.tenantName} has been ${status.toLowerCase()}.`
      )
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to update request status.'
      )
    } finally {
      setUpdatingRequestId(null)
    }
  }

  const toggleFacility = (facility: string) => {
    setForm((prev) => ({
      ...prev,
      facilities: prev.facilities.includes(facility)
        ? prev.facilities.filter((f) => f !== facility)
        : [...prev.facilities, facility],
    }))
  }

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return
    setError(null)
    try {
      const dataUrls = await Promise.all(Array.from(files).map(fileToDataUrl))
      setForm((prev) => ({
        ...prev,
        images: [...prev.images, ...dataUrls.filter(Boolean)],
      }))
      e.target.value = ''
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to process selected images.'
      )
    }
  }

  const removeImage = (index: number) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }))
  }

  const handleSaveDraft = () => {
    setError(null)
    try {
      localStorage.setItem(draftKey, JSON.stringify(form))
      setSuccess('Property draft saved. You can continue editing or click Submit to publish.')
    } catch {
      setError('Unable to save draft locally (images may exceed browser storage).')
    }
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    const rentAmount = Number(form.rentAmount)
    const bedrooms = Number(form.bedrooms)
    const bathrooms = Number(form.bathrooms)
    const securityDeposit = form.securityDeposit
      ? Number(form.securityDeposit)
      : undefined
    const areaSqft = form.areaSqft ? Number(form.areaSqft) : undefined

    if (!form.title.trim()) {
      setError('Please enter a property title.')
      return
    }
    if (!form.location.trim() || !form.city.trim()) {
      setError('Please enter both the property location and city.')
      return
    }
    if (!Number.isFinite(rentAmount) || rentAmount <= 0) {
      setError('Please enter a valid monthly rent amount.')
      return
    }
    if (!form.description.trim()) {
      setError('Please enter a property description.')
      return
    }
    if (form.images.length === 0) {
      setError('Please upload at least one property image.')
      return
    }

    setIsSubmitting(true)
    try {
      await createProperty({
        title: form.title.trim(),
        propertyType: form.propertyType,
        location: form.location.trim(),
        city: form.city.trim(),
        rentAmount,
        securityDeposit,
        bedrooms,
        bathrooms,
        areaSqft,
        furnishing: form.furnishing,
        facilities: form.facilities,
        description: form.description.trim(),
        images: form.images,
      })

      localStorage.removeItem(draftKey)
      setForm(EMPTY_DRAFT)
      setSuccess(
        'Property submitted successfully! It is now live in the Tenant Panel under Property Search.'
      )
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to submit property.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const activeLabel =
    OWNER_MENU_ITEMS.find((item) => item.id === activeTab)?.label ?? 'Dashboard'

  if (user && !user.profileCompleted) {
    return (
      <CompleteProfilePage
        accentColor="#0f766e"
        roleLabel="Owner"
        onLogout={onLogout}
      />
    )
  }

  return (
    <SidebarPanelLayout
      panelTitle="Owner Panel"
      panelSubtitle="Manage your rental properties, listings, and tenant requests"
      accentColor="#0f766e"
      menuItems={OWNER_MENU_ITEMS}
      activeItem={activeTab}
      onSelectItem={(id) => {
        setActiveTab(id)
        setError(null)
        setSuccess(null)
      }}
      onLogout={onLogout}
    >
      {activeTab === 'profile' ? (
        <ProfileSection mode="view" accentColor="#0f766e" />
      ) : activeTab === 'manage-property' ? (
        <ManagePropertySection />
      ) : activeTab === 'add-property' ? (
        <section className="property-form-card" aria-label="Add Property">
          <div className="property-form-card__header">
            <h2>Add New Property</h2>
            <p>
              Fill in complete property details and upload images. Submitted
              properties appear immediately for tenants in Property Search.
            </p>
          </div>

          {error && (
            <div className="property-form__banner property-form__banner--error" role="alert">
              {error}
            </div>
          )}
          {success && (
            <div className="property-form__banner property-form__banner--success" role="status">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="property-form__grid">
              <div className="property-form__field">
                <label htmlFor="prop-title">Property Title</label>
                <input
                  id="prop-title"
                  type="text"
                  placeholder="e.g. Sunrise Garden Bungalow"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </div>

              <div className="property-form__field">
                <label htmlFor="prop-type">Property Type</label>
                <select
                  id="prop-type"
                  value={form.propertyType}
                  onChange={(e) =>
                    setForm({ ...form, propertyType: e.target.value })
                  }
                >
                  {PROPERTY_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div className="property-form__field">
                <label htmlFor="prop-location">Location / Full Address</label>
                <input
                  id="prop-location"
                  type="text"
                  placeholder="e.g. Lane 5, Koregaon Park"
                  value={form.location}
                  onChange={(e) =>
                    setForm({ ...form, location: e.target.value })
                  }
                  required
                />
              </div>

              <div className="property-form__field">
                <label htmlFor="prop-city">City</label>
                <input
                  id="prop-city"
                  type="text"
                  placeholder="e.g. Pune"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  required
                />
              </div>

              <div className="property-form__field">
                <label htmlFor="prop-rent">Monthly Rent Amount (₹)</label>
                <input
                  id="prop-rent"
                  type="number"
                  min="1"
                  placeholder="e.g. 25000"
                  value={form.rentAmount}
                  onChange={(e) =>
                    setForm({ ...form, rentAmount: e.target.value })
                  }
                  required
                />
              </div>

              <div className="property-form__field">
                <label htmlFor="prop-deposit">Security Deposit (₹)</label>
                <input
                  id="prop-deposit"
                  type="number"
                  min="0"
                  placeholder="e.g. 50000"
                  value={form.securityDeposit}
                  onChange={(e) =>
                    setForm({ ...form, securityDeposit: e.target.value })
                  }
                />
              </div>

              <div className="property-form__field">
                <label htmlFor="prop-bedrooms">Bedrooms</label>
                <input
                  id="prop-bedrooms"
                  type="number"
                  min="0"
                  value={form.bedrooms}
                  onChange={(e) =>
                    setForm({ ...form, bedrooms: e.target.value })
                  }
                  required
                />
              </div>

              <div className="property-form__field">
                <label htmlFor="prop-bathrooms">Bathrooms</label>
                <input
                  id="prop-bathrooms"
                  type="number"
                  min="0"
                  value={form.bathrooms}
                  onChange={(e) =>
                    setForm({ ...form, bathrooms: e.target.value })
                  }
                  required
                />
              </div>

              <div className="property-form__field">
                <label htmlFor="prop-area">Area (sq. ft.)</label>
                <input
                  id="prop-area"
                  type="number"
                  min="0"
                  placeholder="e.g. 1650"
                  value={form.areaSqft}
                  onChange={(e) =>
                    setForm({ ...form, areaSqft: e.target.value })
                  }
                />
              </div>

              <div className="property-form__field">
                <label htmlFor="prop-furnishing">Furnishing</label>
                <select
                  id="prop-furnishing"
                  value={form.furnishing}
                  onChange={(e) =>
                    setForm({ ...form, furnishing: e.target.value })
                  }
                >
                  {FURNISHING_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="property-form__field property-form__field--full">
                <label>Available Facilities</label>
                <div className="property-facilities">
                  {FACILITY_OPTIONS.map((facility) => {
                    const selected = form.facilities.includes(facility)
                    return (
                      <button
                        key={facility}
                        type="button"
                        className={`property-facility-pill ${
                          selected ? 'is-selected' : ''
                        }`}
                        onClick={() => toggleFacility(facility)}
                      >
                        {facility}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="property-form__field property-form__field--full">
                <label htmlFor="prop-description">Description</label>
                <textarea
                  id="prop-description"
                  rows={4}
                  placeholder="Describe the neighborhood, nearby landmarks, lease rules, and highlights..."
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  required
                />
              </div>

              <div className="property-form__field property-form__field--full">
                <label htmlFor="prop-images">
                  Upload Property Images (Multiple Allowed)
                </label>
                <div className="property-upload-box">
                  <input
                    id="prop-images"
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                  />
                  {form.images.length > 0 && (
                    <div className="property-preview-grid">
                      {form.images.map((src, index) => (
                        <div className="property-preview-item" key={index}>
                          <img
                            src={src}
                            alt={`Property preview ${index + 1}`}
                          />
                          <button
                            type="button"
                            className="property-preview-remove"
                            onClick={() => removeImage(index)}
                            aria-label={`Remove image ${index + 1}`}
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="property-form__actions">
              <button
                type="button"
                className="property-btn property-btn--save"
                onClick={handleSaveDraft}
                disabled={isSubmitting}
              >
                Save
              </button>
              <button
                type="submit"
                className="property-btn property-btn--submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Submitting...' : 'Submit'}
              </button>
            </div>
          </form>
        </section>
      ) : activeTab === 'rental-requests' ? (
        <section aria-label="Rental Requests">
          <div className="owner-requests-toolbar">
            <h2>Incoming Rental Requests</h2>
            <button
              type="button"
              className="property-btn property-btn--save"
              onClick={() => {
                fetchOwnerRentalRequests()
                  .then((data) => {
                    setRentalRequests(data)
                    setError(null)
                  })
                  .catch((err) => {
                    setError(
                      err instanceof Error
                        ? err.message
                        : 'Unable to load rental requests.'
                    )
                  })
              }}
            >
              Refresh Requests
            </button>
          </div>

          {error && (
            <div className="property-form__banner property-form__banner--error" role="alert">
              {error}
            </div>
          )}
          {success && (
            <div className="property-form__banner property-form__banner--success" role="status">
              {success}
            </div>
          )}

          {rentalRequests.length === 0 ? (
            <div className="blank-page-card">
              <h2>No Rental Requests Yet</h2>
              <p>
                When a tenant sends a rental request for one of your properties,
                it will appear here for you to accept or reject.
              </p>
            </div>
          ) : (
            <div className="owner-requests-list">
              {rentalRequests.map((req) => (
                <article className="owner-request-card" key={req.id}>
                  <div className="owner-request-card__top">
                    <h3 className="owner-request-card__title">
                      {req.propertyTitle}
                    </h3>
                    <span
                      className={`request-status-badge request-status-badge--${req.status.toLowerCase()}`}
                    >
                      {req.status}
                    </span>
                  </div>

                  <p className="owner-request-card__meta">
                    {req.propertyLocation}, {req.propertyCity} &bull; ₹
                    {req.rentAmount.toLocaleString()}/mo
                  </p>
                  <p className="owner-request-card__meta">
                    <strong>Tenant:</strong> {req.tenantName} ({req.tenantEmail})
                    {req.tenantPhone ? ` • ${req.tenantPhone}` : ''}
                  </p>
                  <p className="owner-request-card__meta">
                    <strong>Preferred Move-in Date:</strong> {req.moveInDate}
                  </p>
                  {req.message && (
                    <p className="owner-request-card__meta">
                      <strong>Message:</strong> {req.message}
                    </p>
                  )}

                  {req.status === 'PENDING' && (
                    <div className="owner-request-actions">
                      <button
                        type="button"
                        className="owner-btn-accept"
                        disabled={updatingRequestId === req.id}
                        onClick={() =>
                          void handleRequestAction(req.id, 'ACCEPTED')
                        }
                      >
                        {updatingRequestId === req.id ? 'Updating...' : 'Accept'}
                      </button>
                      <button
                        type="button"
                        className="owner-btn-reject"
                        disabled={updatingRequestId === req.id}
                        onClick={() =>
                          void handleRequestAction(req.id, 'REJECTED')
                        }
                      >
                        {updatingRequestId === req.id ? 'Updating...' : 'Reject'}
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      ) : (
        <section className="blank-page-card" aria-label={activeLabel}>
          <h2>{activeLabel}</h2>
          <p>This page is currently blank.</p>
        </section>
      )}
    </SidebarPanelLayout>
  )
}
