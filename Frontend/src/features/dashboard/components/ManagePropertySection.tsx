import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import {
  deleteOwnerProperty,
  fetchOwnerProperties,
  updateOwnerProperty,
  updatePropertyAvailability,
} from '../services/propertyService'
import {
  FACILITY_OPTIONS,
  FURNISHING_OPTIONS,
  PROPERTY_TYPES,
  type PropertyItem,
} from '../types'
import './ManagePropertySection.css'

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result ?? ''))
    reader.onerror = () => reject(new Error(`Failed to read ${file.name}`))
    reader.readAsDataURL(file)
  })
}

export function ManagePropertySection() {
  const [properties, setProperties] = useState<PropertyItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null)
  const [busyId, setBusyId] = useState<number | null>(null)

  // Edit state
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editForm, setEditForm] = useState({
    title: '',
    propertyType: String(PROPERTY_TYPES[0]),
    location: '',
    city: '',
    rentAmount: '',
    securityDeposit: '',
    bedrooms: '2',
    bathrooms: '2',
    areaSqft: '',
    furnishing: String(FURNISHING_OPTIONS[0]),
    facilities: [] as string[],
    description: '',
    images: [] as string[],
  })

  useEffect(() => {
    let active = true
    fetchOwnerProperties()
      .then((data) => {
        if (active) {
          setProperties(data)
          setError(null)
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load your properties.'
          )
        }
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const startEdit = (prop: PropertyItem) => {
    setEditingId(prop.id)
    setConfirmDeleteId(null)
    setError(null)
    setSuccess(null)
    setEditForm({
      title: prop.title,
      propertyType: prop.propertyType,
      location: prop.location,
      city: prop.city,
      rentAmount: String(prop.rentAmount),
      securityDeposit: prop.securityDeposit ? String(prop.securityDeposit) : '',
      bedrooms: String(prop.bedrooms),
      bathrooms: String(prop.bathrooms),
      areaSqft: prop.areaSqft ? String(prop.areaSqft) : '',
      furnishing: prop.furnishing || FURNISHING_OPTIONS[0],
      facilities: prop.facilities ?? [],
      description: prop.description,
      images: prop.images ?? [],
    })
  }

  const toggleEditFacility = (facility: string) => {
    setEditForm((prev) => ({
      ...prev,
      facilities: prev.facilities.includes(facility)
        ? prev.facilities.filter((f) => f !== facility)
        : [...prev.facilities, facility],
    }))
  }

  const handleEditImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return
    try {
      const urls = await Promise.all(Array.from(files).map(fileToDataUrl))
      setEditForm((prev) => ({
        ...prev,
        images: [...prev.images, ...urls.filter(Boolean)],
      }))
      e.target.value = ''
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to process images.'
      )
    }
  }

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault()
    if (editingId == null) return
    setError(null)
    setSuccess(null)

    const rentAmount = Number(editForm.rentAmount)
    if (!editForm.title.trim() || !editForm.location.trim() || !editForm.city.trim() || !editForm.description.trim()) {
      setError('Please fill in all required property fields.')
      return
    }
    if (!Number.isFinite(rentAmount) || rentAmount <= 0) {
      setError('Please enter a valid monthly rent amount.')
      return
    }
    if (editForm.images.length === 0) {
      setError('Please keep at least one property image.')
      return
    }

    setBusyId(editingId)
    try {
      const updated = await updateOwnerProperty(editingId, {
        title: editForm.title.trim(),
        propertyType: editForm.propertyType,
        location: editForm.location.trim(),
        city: editForm.city.trim(),
        rentAmount,
        securityDeposit: editForm.securityDeposit
          ? Number(editForm.securityDeposit)
          : undefined,
        bedrooms: Number(editForm.bedrooms),
        bathrooms: Number(editForm.bathrooms),
        areaSqft: editForm.areaSqft ? Number(editForm.areaSqft) : undefined,
        furnishing: editForm.furnishing,
        facilities: editForm.facilities,
        description: editForm.description.trim(),
        images: editForm.images,
      })

      setProperties((prev) =>
        prev.map((p) => (p.id === updated.id ? updated : p))
      )
      setEditingId(null)
      setSuccess(`Updated "${updated.title}" successfully.`)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to update property.'
      )
    } finally {
      setBusyId(null)
    }
  }

  const handleToggleAvailability = async (prop: PropertyItem) => {
    setError(null)
    setSuccess(null)
    const currentlyAvailable = prop.availabilityStatus !== 'Not Available'
    setBusyId(prop.id)
    try {
      const updated = await updatePropertyAvailability(
        prop.id,
        !currentlyAvailable
      )
      setProperties((prev) =>
        prev.map((p) => (p.id === updated.id ? updated : p))
      )
      setSuccess(
        `"${updated.title}" is now marked as ${updated.availabilityStatus ?? 'Available'}.`
      )
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to update availability status.'
      )
    } finally {
      setBusyId(null)
    }
  }

  const handleConfirmDelete = async (prop: PropertyItem) => {
    setError(null)
    setSuccess(null)
    setBusyId(prop.id)
    try {
      await deleteOwnerProperty(prop.id)
      setProperties((prev) => prev.filter((p) => p.id !== prop.id))
      setConfirmDeleteId(null)
      setSuccess(`Deleted "${prop.title}".`)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to delete property.'
      )
    } finally {
      setBusyId(null)
    }
  }

  return (
    <section aria-label="Manage Property">
      <div className="manage-prop-toolbar">
        <div>
          <h2>Manage Your Properties</h2>
          <p>
            View, edit, update availability, or delete properties you have
            added.
          </p>
        </div>
        <button
          type="button"
          className="property-btn property-btn--save"
          onClick={() => {
            setIsLoading(true)
            fetchOwnerProperties()
              .then((data) => {
                setProperties(data)
                setError(null)
              })
              .catch((err) => {
                setError(
                  err instanceof Error
                    ? err.message
                    : 'Unable to refresh properties.'
                )
              })
              .finally(() => setIsLoading(false))
          }}
        >
          Refresh Properties
        </button>
      </div>

      {error && (
        <div
          className="property-form__banner property-form__banner--error"
          role="alert"
        >
          {error}
        </div>
      )}
      {success && (
        <div
          className="property-form__banner property-form__banner--success"
          role="status"
        >
          {success}
        </div>
      )}

      {editingId !== null && (
        <div className="property-form-card" style={{ marginBottom: '20px' }}>
          <div className="property-form-card__header">
            <h2>Edit Property</h2>
            <p>Update property details and images, then click Save Changes.</p>
          </div>
          <form onSubmit={handleSaveEdit} noValidate>
            <div className="property-form__grid">
              <div className="property-form__field">
                <label htmlFor="edit-title">Property Name</label>
                <input
                  id="edit-title"
                  type="text"
                  value={editForm.title}
                  onChange={(e) =>
                    setEditForm({ ...editForm, title: e.target.value })
                  }
                  required
                />
              </div>
              <div className="property-form__field">
                <label htmlFor="edit-type">Property Type</label>
                <select
                  id="edit-type"
                  value={editForm.propertyType}
                  onChange={(e) =>
                    setEditForm({ ...editForm, propertyType: e.target.value })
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
                <label htmlFor="edit-location">Location</label>
                <input
                  id="edit-location"
                  type="text"
                  value={editForm.location}
                  onChange={(e) =>
                    setEditForm({ ...editForm, location: e.target.value })
                  }
                  required
                />
              </div>
              <div className="property-form__field">
                <label htmlFor="edit-city">City</label>
                <input
                  id="edit-city"
                  type="text"
                  value={editForm.city}
                  onChange={(e) =>
                    setEditForm({ ...editForm, city: e.target.value })
                  }
                  required
                />
              </div>
              <div className="property-form__field">
                <label htmlFor="edit-rent">Monthly Rent (₹)</label>
                <input
                  id="edit-rent"
                  type="number"
                  min="1"
                  value={editForm.rentAmount}
                  onChange={(e) =>
                    setEditForm({ ...editForm, rentAmount: e.target.value })
                  }
                  required
                />
              </div>
              <div className="property-form__field">
                <label htmlFor="edit-deposit">Security Deposit (₹)</label>
                <input
                  id="edit-deposit"
                  type="number"
                  min="0"
                  value={editForm.securityDeposit}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      securityDeposit: e.target.value,
                    })
                  }
                />
              </div>
              <div className="property-form__field">
                <label htmlFor="edit-bedrooms">Bedrooms</label>
                <input
                  id="edit-bedrooms"
                  type="number"
                  min="0"
                  value={editForm.bedrooms}
                  onChange={(e) =>
                    setEditForm({ ...editForm, bedrooms: e.target.value })
                  }
                />
              </div>
              <div className="property-form__field">
                <label htmlFor="edit-bathrooms">Bathrooms</label>
                <input
                  id="edit-bathrooms"
                  type="number"
                  min="0"
                  value={editForm.bathrooms}
                  onChange={(e) =>
                    setEditForm({ ...editForm, bathrooms: e.target.value })
                  }
                />
              </div>
              <div className="property-form__field">
                <label htmlFor="edit-area">Area (sq. ft.)</label>
                <input
                  id="edit-area"
                  type="number"
                  min="0"
                  value={editForm.areaSqft}
                  onChange={(e) =>
                    setEditForm({ ...editForm, areaSqft: e.target.value })
                  }
                />
              </div>
              <div className="property-form__field">
                <label htmlFor="edit-furnishing">Furnishing</label>
                <select
                  id="edit-furnishing"
                  value={editForm.furnishing}
                  onChange={(e) =>
                    setEditForm({ ...editForm, furnishing: e.target.value })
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
                <label>Facilities</label>
                <div className="property-facilities">
                  {FACILITY_OPTIONS.map((fac) => (
                    <button
                      key={fac}
                      type="button"
                      className={`property-facility-pill ${
                        editForm.facilities.includes(fac) ? 'is-selected' : ''
                      }`}
                      onClick={() => toggleEditFacility(fac)}
                    >
                      {fac}
                    </button>
                  ))}
                </div>
              </div>
              <div className="property-form__field property-form__field--full">
                <label htmlFor="edit-desc">Description</label>
                <textarea
                  id="edit-desc"
                  rows={3}
                  value={editForm.description}
                  onChange={(e) =>
                    setEditForm({ ...editForm, description: e.target.value })
                  }
                  required
                />
              </div>
              <div className="property-form__field property-form__field--full">
                <label htmlFor="edit-images">Property Images</label>
                <div className="property-upload-box">
                  <input
                    id="edit-images"
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleEditImageUpload}
                  />
                  {editForm.images.length > 0 && (
                    <div className="property-preview-grid">
                      {editForm.images.map((src, idx) => (
                        <div className="property-preview-item" key={idx}>
                          <img src={src} alt={`Property ${idx + 1}`} />
                          <button
                            type="button"
                            className="property-preview-remove"
                            onClick={() =>
                              setEditForm((prev) => ({
                                ...prev,
                                images: prev.images.filter((_, i) => i !== idx),
                              }))
                            }
                            aria-label={`Remove image ${idx + 1}`}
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
                onClick={() => setEditingId(null)}
                disabled={busyId === editingId}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="property-btn property-btn--submit"
                disabled={busyId === editingId}
              >
                {busyId === editingId ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {isLoading ? (
        <div className="blank-page-card">
          <p>Loading your properties...</p>
        </div>
      ) : properties.length === 0 ? (
        <div className="blank-page-card">
          <h2>No Properties Available Yet</h2>
          <p>No properties are available yet. Add a property from Add Property to manage it here.</p>
        </div>
      ) : (
        <div className="manage-prop-grid">
          {properties.map((prop) => {
            const isAvailable = prop.availabilityStatus !== 'Not Available'
            return (
              <article className="manage-prop-card" key={prop.id}>
                {prop.images[0] && (
                  <div className="manage-prop-image-wrap">
                    <img src={prop.images[0]} alt={prop.title} />
                    <span
                      className={`manage-prop-status ${
                        isAvailable
                          ? 'manage-prop-status--available'
                          : 'manage-prop-status--unavailable'
                      }`}
                    >
                      {isAvailable ? 'Available' : 'Not Available'}
                    </span>
                  </div>
                )}

                <div className="manage-prop-body">
                  <div className="manage-prop-top">
                    <span className="manage-prop-type">{prop.propertyType}</span>
                    <span className="manage-prop-rent">
                      ₹{prop.rentAmount.toLocaleString()}/mo
                    </span>
                  </div>

                  <h3 className="manage-prop-title">{prop.title}</h3>
                  <p className="manage-prop-location">
                    {prop.location}, {prop.city}
                  </p>

                  <div className="manage-prop-specs">
                    <span>{prop.bedrooms} Beds</span>
                    <span>{prop.bathrooms} Baths</span>
                    <span>{isAvailable ? 'Available' : 'Not Available'}</span>
                  </div>

                  <p className="manage-prop-desc">{prop.description}</p>

                  <div className="manage-prop-actions">
                    <button
                      type="button"
                      className="manage-prop-btn manage-prop-btn--edit"
                      onClick={() => startEdit(prop)}
                      disabled={busyId === prop.id}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="manage-prop-btn manage-prop-btn--avail"
                      onClick={() => void handleToggleAvailability(prop)}
                      disabled={busyId === prop.id}
                    >
                      {isAvailable ? 'Mark Not Available' : 'Mark Available'}
                    </button>
                    <button
                      type="button"
                      className="manage-prop-btn manage-prop-btn--delete"
                      onClick={() => setConfirmDeleteId(prop.id)}
                      disabled={busyId === prop.id}
                    >
                      Delete
                    </button>
                  </div>

                  {confirmDeleteId === prop.id && (
                    <div className="manage-prop-confirm" role="alertdialog">
                      <p>
                        Are you sure you want to delete &quot;{prop.title}&quot;?
                      </p>
                      <div className="manage-prop-confirm__btns">
                        <button
                          type="button"
                          className="manage-prop-btn manage-prop-btn--delete"
                          onClick={() => void handleConfirmDelete(prop)}
                          disabled={busyId === prop.id}
                        >
                          {busyId === prop.id
                            ? 'Deleting...'
                            : 'Confirm Delete'}
                        </button>
                        <button
                          type="button"
                          className="manage-prop-btn"
                          onClick={() => setConfirmDeleteId(null)}
                          disabled={busyId === prop.id}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
