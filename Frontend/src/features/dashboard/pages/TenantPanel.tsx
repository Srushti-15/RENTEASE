import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { useAuth } from '../../../hooks/useAuth'
import { ProfileSection } from '../components/ProfileSection'
import {
  SidebarPanelLayout,
  type SidebarMenuItem,
} from '../components/SidebarPanelLayout'
import {
  addToWishlist,
  createRentalRequest,
  fetchAllProperties,
  fetchTenantRentalRequests,
  fetchWishlist,
  fetchWishlistIds,
  removeFromWishlist,
} from '../services/propertyService'
import type { PropertyItem, RentalRequestItem } from '../types'
import { CompleteProfilePage } from './CompleteProfilePage'
import './TenantPanel.css'

const TENANT_MENU_ITEMS: readonly SidebarMenuItem[] = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'profile', label: 'Profile' },
  { id: 'property-search', label: 'Property Search' },
  { id: 'wishlist', label: 'Wishlist' },
  { id: 'booking', label: 'Booking' },
  { id: 'booking-tracking', label: 'Booking Tracking' },
  { id: 'logout', label: 'Logout' },
] as const

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  )
}

function getStatusBadgeClass(status: RentalRequestItem['status']): string {
  switch (status) {
    case 'ACCEPTED':
      return 'request-status-badge request-status-badge--accepted'
    case 'REJECTED':
      return 'request-status-badge request-status-badge--rejected'
    default:
      return 'request-status-badge request-status-badge--pending'
  }
}

function PropertyCard({
  property,
  isWishlisted,
  existingRequest,
  onToggleWishlist,
  onSendRentalRequest,
}: {
  property: PropertyItem
  isWishlisted: boolean
  existingRequest?: RentalRequestItem
  onToggleWishlist: (property: PropertyItem) => void
  onSendRentalRequest: (property: PropertyItem) => void
}) {
  const [selectedImageIdx, setSelectedImageIdx] = useState(0)
  const images = property.images ?? []
  const activeImage = images[selectedImageIdx] ?? images[0]

  return (
    <article className="tenant-property-card">
      {activeImage && (
        <div className="tenant-property-gallery">
          <button
            type="button"
            className={`tenant-wishlist-btn ${isWishlisted ? 'is-saved' : ''}`}
            onClick={() => onToggleWishlist(property)}
            aria-label={
              isWishlisted
                ? `Remove ${property.title} from wishlist`
                : `Save ${property.title} to wishlist`
            }
            aria-pressed={isWishlisted}
            title={isWishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'}
          >
            <HeartIcon filled={isWishlisted} />
          </button>

          <img
            src={activeImage}
            alt={property.title}
            className="tenant-property-main-img"
          />
          {images.length > 1 && (
            <div className="tenant-property-thumbs">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  className={`tenant-property-thumb ${
                    idx === selectedImageIdx ? 'is-active' : ''
                  }`}
                  onClick={() => setSelectedImageIdx(idx)}
                  aria-label={`View image ${idx + 1} of ${property.title}`}
                >
                  <img src={img} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="tenant-property-body">
        <div className="tenant-property-top">
          <span className="tenant-property-type">{property.propertyType}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="tenant-property-rent">
              ₹{property.rentAmount.toLocaleString()}/mo
            </span>
            {!activeImage && (
              <button
                type="button"
                className={`tenant-wishlist-btn tenant-wishlist-btn--inline ${
                  isWishlisted ? 'is-saved' : ''
                }`}
                onClick={() => onToggleWishlist(property)}
                aria-label={
                  isWishlisted
                    ? `Remove ${property.title} from wishlist`
                    : `Save ${property.title} to wishlist`
                }
                aria-pressed={isWishlisted}
              >
                <HeartIcon filled={isWishlisted} />
              </button>
            )}
          </div>
        </div>

        <h3 className="tenant-property-title">{property.title}</h3>
        <p className="tenant-property-location">
          {property.location}, {property.city}
        </p>

        <div className="tenant-property-specs">
          <span>{property.bedrooms} Beds</span>
          <span>{property.bathrooms} Baths</span>
          {property.areaSqft ? <span>{property.areaSqft} sq.ft.</span> : null}
          {property.furnishing ? <span>{property.furnishing}</span> : null}
          {property.securityDeposit ? (
            <span>Deposit: ₹{property.securityDeposit.toLocaleString()}</span>
          ) : null}
        </div>

        <p className="tenant-property-desc">{property.description}</p>

        {property.facilities.length > 0 && (
          <div className="tenant-property-facilities">
            {property.facilities.map((facility) => (
              <span key={facility}>{facility}</span>
            ))}
          </div>
        )}

        <div className="tenant-property-owner">
          <div>
            <strong>Owner:</strong> {property.ownerName}
            {property.ownerPhone ? ` (${property.ownerPhone})` : ''} &bull;{' '}
            {property.ownerEmail}
          </div>

          {existingRequest ? (
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span>Rental Request Status:</span>
              <span className={getStatusBadgeClass(existingRequest.status)}>
                {existingRequest.status}
              </span>
            </div>
          ) : (
            <button
              type="button"
              className="tenant-request-btn"
              onClick={() => onSendRentalRequest(property)}
            >
              Send Rental Request
            </button>
          )}
        </div>
      </div>
    </article>
  )
}

export function TenantPanel({ onLogout }: { onLogout: () => void }) {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState<string>('dashboard')
  const [properties, setProperties] = useState<PropertyItem[]>([])
  const [wishlistProperties, setWishlistProperties] = useState<PropertyItem[]>([])
  const [wishlistIds, setWishlistIds] = useState<Set<number>>(() => new Set())
  const [rentalRequests, setRentalRequests] = useState<RentalRequestItem[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [bookingSuccess, setBookingSuccess] = useState<string | null>(null)

  // Booking form state
  const [selectedPropertyId, setSelectedPropertyId] = useState<string>('')
  const [moveInDate, setMoveInDate] = useState('')
  const [requestMessage, setRequestMessage] = useState('')
  const [isSendingRequest, setIsSendingRequest] = useState(false)

  const loadProperties = useCallback(async (showLoader = false) => {
    if (showLoader) setIsLoading(true)
    setError(null)
    try {
      const [allProps, savedIds, sentRequests] = await Promise.all([
        fetchAllProperties(),
        fetchWishlistIds(),
        fetchTenantRentalRequests(),
      ])
      setProperties(allProps)
      setWishlistIds(new Set(savedIds))
      setRentalRequests(sentRequests)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load properties.'
      )
    } finally {
      if (showLoader) setIsLoading(false)
    }
  }, [])

  // Real-time sync for Property Search
  useEffect(() => {
    if (activeTab !== 'property-search') return
    let active = true

    const syncProperties = () => {
      Promise.all([
        fetchAllProperties(),
        fetchWishlistIds(),
        fetchTenantRentalRequests(),
      ])
        .then(([allProps, savedIds, sentRequests]) => {
          if (active) {
            setProperties(allProps)
            setWishlistIds(new Set(savedIds))
            setRentalRequests(sentRequests)
            setError(null)
          }
        })
        .catch((err) => {
          if (active) {
            setError(
              err instanceof Error ? err.message : 'Unable to load properties.'
            )
          }
        })
    }

    syncProperties()
    const intervalId = window.setInterval(syncProperties, 5000)
    return () => {
      active = false
      window.clearInterval(intervalId)
    }
  }, [activeTab])

  // Load user's saved Wishlist when opening the Wishlist tab
  useEffect(() => {
    if (activeTab !== 'wishlist') return
    let active = true

    Promise.all([fetchWishlist(), fetchTenantRentalRequests()])
      .then(([saved, sentRequests]) => {
        if (active) {
          setWishlistProperties(saved)
          setWishlistIds(new Set(saved.map((p) => p.id)))
          setRentalRequests(sentRequests)
          setError(null)
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Unable to load wishlist.'
          )
        }
      })

    return () => {
      active = false
    }
  }, [activeTab])

  // Load properties & sent requests in Booking and Booking Tracking tabs (with 5s polling for live Accept/Reject updates)
  useEffect(() => {
    if (activeTab !== 'booking' && activeTab !== 'booking-tracking') return
    let active = true

    const syncBookingData = () => {
      Promise.all([fetchAllProperties(), fetchTenantRentalRequests()])
        .then(([allProps, sentRequests]) => {
          if (active) {
            setProperties(allProps)
            setRentalRequests(sentRequests)
            setError(null)
          }
        })
        .catch((err) => {
          if (active) {
            setError(
              err instanceof Error ? err.message : 'Unable to load booking data.'
            )
          }
        })
    }

    syncBookingData()
    const intervalId = window.setInterval(syncBookingData, 5000)
    return () => {
      active = false
      window.clearInterval(intervalId)
    }
  }, [activeTab])

  const handleToggleWishlist = async (property: PropertyItem) => {
    setError(null)
    const currentlySaved = wishlistIds.has(property.id)
    try {
      if (currentlySaved) {
        await removeFromWishlist(property.id)
        setWishlistIds((prev) => {
          const next = new Set(prev)
          next.delete(property.id)
          return next
        })
        setWishlistProperties((prev) =>
          prev.filter((item) => item.id !== property.id)
        )
      } else {
        await addToWishlist(property.id)
        setWishlistIds((prev) => {
          const next = new Set(prev)
          next.add(property.id)
          return next
        })
        setWishlistProperties((prev) =>
          prev.some((item) => item.id === property.id) ? prev : [property, ...prev]
        )
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to update wishlist.'
      )
    }
  }

  const handleOpenBookingForProperty = (property: PropertyItem) => {
    setSelectedPropertyId(String(property.id))
    setError(null)
    setBookingSuccess(null)
    setActiveTab('booking')
  }

  const handleSendBookingRequest = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    setBookingSuccess(null)

    const propertyId = Number(selectedPropertyId)
    if (!propertyId) {
      setError('Please select a property.')
      return
    }
    if (!moveInDate) {
      setError('Please select your preferred move-in date.')
      return
    }

    setIsSendingRequest(true)
    try {
      const created = await createRentalRequest({
        propertyId,
        moveInDate,
        message: requestMessage.trim() || undefined,
      })
      setRentalRequests((prev) => [created, ...prev])
      setMoveInDate('')
      setRequestMessage('')
      setBookingSuccess(
        `Rental request sent to ${created.ownerName} for "${created.propertyTitle}".`
      )
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to send rental request.'
      )
    } finally {
      setIsSendingRequest(false)
    }
  }

  const getLatestRequestForProperty = (propertyId: number) =>
    rentalRequests.find((req) => req.propertyId === propertyId)

  const filteredProperties = properties.filter((item) => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return true
    return (
      item.title.toLowerCase().includes(q) ||
      item.city.toLowerCase().includes(q) ||
      item.location.toLowerCase().includes(q) ||
      item.propertyType.toLowerCase().includes(q)
    )
  })

  const activeLabel =
    TENANT_MENU_ITEMS.find((item) => item.id === activeTab)?.label ?? 'Dashboard'

  if (user && !user.profileCompleted) {
    return (
      <CompleteProfilePage
        accentColor="#7c3aed"
        roleLabel="Tenant"
        onLogout={onLogout}
      />
    )
  }

  return (
    <SidebarPanelLayout
      panelTitle="Tenant / Rental Panel"
      panelSubtitle="Search available rental properties, save favorites, and send rental requests"
      accentColor="#7c3aed"
      menuItems={TENANT_MENU_ITEMS}
      activeItem={activeTab}
      onSelectItem={(id) => {
        setActiveTab(id)
        setError(null)
        setBookingSuccess(null)
      }}
      onLogout={onLogout}
    >
      {activeTab === 'profile' ? (
        <ProfileSection mode="view" accentColor="#7c3aed" />
      ) : activeTab === 'property-search' ? (
        <section aria-label="Property Search">
          <div className="tenant-search-toolbar">
            <input
              type="search"
              className="tenant-search-input"
              placeholder="Search by title, city, location, or property type..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button
              type="button"
              className="tenant-refresh-btn"
              onClick={() => void loadProperties(true)}
            >
              {isLoading ? 'Refreshing...' : 'Refresh Listings'}
            </button>
          </div>

          {error && (
            <div className="property-form__banner property-form__banner--error" role="alert">
              {error}
            </div>
          )}

          {!isLoading && filteredProperties.length === 0 ? (
            <div className="blank-page-card">
              <h2>No Properties Found</h2>
              <p>
                {properties.length === 0
                  ? 'No properties have been submitted by owners yet. New listings will appear here automatically.'
                  : 'No properties match your search filter.'}
              </p>
            </div>
          ) : (
            <div className="tenant-property-list">
              {filteredProperties.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  isWishlisted={wishlistIds.has(property.id)}
                  existingRequest={getLatestRequestForProperty(property.id)}
                  onToggleWishlist={(p) => void handleToggleWishlist(p)}
                  onSendRentalRequest={handleOpenBookingForProperty}
                />
              ))}
            </div>
          )}
        </section>
      ) : activeTab === 'wishlist' ? (
        <section aria-label="Wishlist">
          {error && (
            <div className="property-form__banner property-form__banner--error" role="alert">
              {error}
            </div>
          )}

          {wishlistProperties.length === 0 ? (
            <div className="blank-page-card">
              <h2>Your Wishlist is Empty</h2>
              <p>
                Click the heart icon on any property in Property Search to save
                it to your wishlist.
              </p>
            </div>
          ) : (
            <div className="tenant-property-list">
              {wishlistProperties.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  isWishlisted={true}
                  existingRequest={getLatestRequestForProperty(property.id)}
                  onToggleWishlist={(p) => void handleToggleWishlist(p)}
                  onSendRentalRequest={handleOpenBookingForProperty}
                />
              ))}
            </div>
          )}
        </section>
      ) : activeTab === 'booking' ? (
        <section aria-label="Booking">
          {error && (
            <div className="property-form__banner property-form__banner--error" role="alert">
              {error}
            </div>
          )}
          {bookingSuccess && (
            <div className="property-form__banner property-form__banner--success" role="status">
              {bookingSuccess}
            </div>
          )}

          <div className="tenant-booking-grid">
            <div className="tenant-booking-card">
              <h2>Send Rental Request</h2>
              <p>
                Choose a property you like and send a rental request directly to
                the owner.
              </p>

              <form
                className="tenant-booking-form"
                onSubmit={handleSendBookingRequest}
                noValidate
              >
                <div className="tenant-booking-field">
                  <label htmlFor="booking-property">Select Property</label>
                  <select
                    id="booking-property"
                    value={selectedPropertyId}
                    onChange={(e) => setSelectedPropertyId(e.target.value)}
                    required
                  >
                    <option value="">-- Choose a property --</option>
                    {properties.map((prop) => (
                      <option key={prop.id} value={String(prop.id)}>
                        {prop.title} — {prop.city} (₹
                        {prop.rentAmount.toLocaleString()}/mo)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="tenant-booking-field">
                  <label htmlFor="booking-movein">Preferred Move-in Date</label>
                  <input
                    id="booking-movein"
                    type="date"
                    value={moveInDate}
                    onChange={(e) => setMoveInDate(e.target.value)}
                    required
                  />
                </div>

                <div className="tenant-booking-field">
                  <label htmlFor="booking-message">
                    Message to Owner (Optional)
                  </label>
                  <textarea
                    id="booking-message"
                    rows={3}
                    placeholder="Introduce yourself, family size, or lease duration..."
                    value={requestMessage}
                    onChange={(e) => setRequestMessage(e.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  className="tenant-request-btn"
                  disabled={isSendingRequest}
                >
                  {isSendingRequest
                    ? 'Sending Request...'
                    : 'Send Rental Request'}
                </button>
              </form>
            </div>

            <div className="tenant-booking-card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '10px',
                  marginBottom: '6px',
                }}
              >
                <h2 style={{ margin: 0 }}>My Rental Requests</h2>
                <button
                  type="button"
                  className="tenant-refresh-btn"
                  style={{ padding: '6px 12px', fontSize: '12.5px' }}
                  onClick={() => {
                    fetchTenantRentalRequests()
                      .then((sentRequests) => {
                        setRentalRequests(sentRequests)
                        setError(null)
                      })
                      .catch((err) => {
                        setError(
                          err instanceof Error
                            ? err.message
                            : 'Unable to refresh rental requests.'
                        )
                      })
                  }}
                >
                  Refresh Status
                </button>
              </div>
              <p>
                Track whether the property owner has accepted or rejected your
                requests.
              </p>

              {rentalRequests.length === 0 ? (
                <div className="blank-page-card" style={{ padding: '28px 16px' }}>
                  <p>You have not sent any rental requests yet.</p>
                </div>
              ) : (
                <div className="tenant-requests-list">
                  {rentalRequests.map((req) => (
                    <div className="tenant-request-item" key={req.id}>
                      <div className="tenant-request-item__top">
                        <h3 className="tenant-request-item__title">
                          {req.propertyTitle}
                        </h3>
                        <span className={getStatusBadgeClass(req.status)}>
                          {req.status}
                        </span>
                      </div>
                      <p className="tenant-request-item__meta">
                        {req.propertyLocation}, {req.propertyCity} &bull; ₹
                        {req.rentAmount.toLocaleString()}/mo
                      </p>
                      <p className="tenant-request-item__meta">
                        <strong>Move-in Date:</strong> {req.moveInDate} &bull;{' '}
                        <strong>Owner:</strong> {req.ownerName}
                      </p>
                      {req.message && (
                        <p className="tenant-request-item__meta">
                          <strong>Message:</strong> {req.message}
                        </p>
                      )}
                      <p
                        className={`tenant-request-notice tenant-request-notice--${req.status.toLowerCase()}`}
                      >
                        {req.status === 'ACCEPTED'
                          ? 'Accepted: The owner accepted your rental request.'
                          : req.status === 'REJECTED'
                            ? 'Rejected: The owner rejected your rental request.'
                            : 'Pending: Waiting for the owner to accept or reject.'}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      ) : activeTab === 'booking-tracking' ? (
        <section aria-label="Booking Tracking">
          {error && (
            <div className="property-form__banner property-form__banner--error" role="alert">
              {error}
            </div>
          )}

          <div className="tenant-booking-card">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '10px',
                marginBottom: '6px',
              }}
            >
              <h2 style={{ margin: 0 }}>Booking Tracking</h2>
              <button
                type="button"
                className="tenant-refresh-btn"
                style={{ padding: '6px 12px', fontSize: '12.5px' }}
                onClick={() => {
                  fetchTenantRentalRequests()
                    .then((sentRequests) => {
                      setRentalRequests(sentRequests)
                      setError(null)
                    })
                    .catch((err) => {
                      setError(
                        err instanceof Error
                          ? err.message
                          : 'Unable to refresh booking tracking.'
                      )
                    })
                }}
              >
                Refresh Status
              </button>
            </div>
            <p>
              View rental requests that have been accepted or rejected by the
              property owner.
            </p>

            {(() => {
              const respondedRequests = rentalRequests.filter(
                (req) => req.status === 'ACCEPTED' || req.status === 'REJECTED'
              )
              if (respondedRequests.length === 0) {
                return (
                  <div className="blank-page-card" style={{ padding: '28px 16px' }}>
                    <h2>No Accepted or Rejected Requests Yet</h2>
                    <p>
                      Once a property owner accepts or rejects your rental
                      request, it will appear here.
                    </p>
                  </div>
                )
              }
              return (
                <div className="tenant-requests-list">
                  {respondedRequests.map((req) => (
                    <div className="tenant-request-item" key={req.id}>
                      <div className="tenant-request-item__top">
                        <h3 className="tenant-request-item__title">
                          {req.propertyTitle}
                        </h3>
                        <span className={getStatusBadgeClass(req.status)}>
                          {req.status}
                        </span>
                      </div>
                      <p className="tenant-request-item__meta">
                        {req.propertyLocation}, {req.propertyCity} &bull; ₹
                        {req.rentAmount.toLocaleString()}/mo
                      </p>
                      <p className="tenant-request-item__meta">
                        <strong>Move-in Date:</strong> {req.moveInDate} &bull;{' '}
                        <strong>Owner:</strong> {req.ownerName} ({req.ownerEmail})
                      </p>
                      {req.message && (
                        <p className="tenant-request-item__meta">
                          <strong>Your Message:</strong> {req.message}
                        </p>
                      )}
                      <p
                        className={`tenant-request-notice tenant-request-notice--${req.status.toLowerCase()}`}
                      >
                        {req.status === 'ACCEPTED'
                          ? 'Accepted: The owner accepted your rental request.'
                          : 'Rejected: The owner rejected your rental request.'}
                      </p>
                    </div>
                  ))}
                </div>
              )
            })()}
          </div>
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
