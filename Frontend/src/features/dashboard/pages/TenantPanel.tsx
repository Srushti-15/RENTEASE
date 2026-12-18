import { useCallback, useEffect, useState } from 'react'
import {
  SidebarPanelLayout,
  type SidebarMenuItem,
} from '../components/SidebarPanelLayout'
import {
  addToWishlist,
  fetchAllProperties,
  fetchWishlist,
  fetchWishlistIds,
  removeFromWishlist,
} from '../services/propertyService'
import type { PropertyItem } from '../types'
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

function PropertyCard({
  property,
  isWishlisted,
  onToggleWishlist,
}: {
  property: PropertyItem
  isWishlisted: boolean
  onToggleWishlist: (property: PropertyItem) => void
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
          <strong>Owner:</strong> {property.ownerName}
          {property.ownerPhone ? ` (${property.ownerPhone})` : ''} &bull;{' '}
          {property.ownerEmail}
        </div>
      </div>
    </article>
  )
}

export function TenantPanel({ onLogout }: { onLogout: () => void }) {
  const [activeTab, setActiveTab] = useState<string>('dashboard')
  const [properties, setProperties] = useState<PropertyItem[]>([])
  const [wishlistProperties, setWishlistProperties] = useState<PropertyItem[]>([])
  const [wishlistIds, setWishlistIds] = useState<Set<number>>(() => new Set())
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadProperties = useCallback(async (showLoader = false) => {
    if (showLoader) setIsLoading(true)
    setError(null)
    try {
      const [allProps, savedIds] = await Promise.all([
        fetchAllProperties(),
        fetchWishlistIds(),
      ])
      setProperties(allProps)
      setWishlistIds(new Set(savedIds))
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
      Promise.all([fetchAllProperties(), fetchWishlistIds()])
        .then(([allProps, savedIds]) => {
          if (active) {
            setProperties(allProps)
            setWishlistIds(new Set(savedIds))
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

    fetchWishlist()
      .then((saved) => {
        if (active) {
          setWishlistProperties(saved)
          setWishlistIds(new Set(saved.map((p) => p.id)))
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

  return (
    <SidebarPanelLayout
      panelTitle="Tenant / Rental Panel"
      panelSubtitle="Search available rental properties, save favorites, and track bookings"
      accentColor="#7c3aed"
      menuItems={TENANT_MENU_ITEMS}
      activeItem={activeTab}
      onSelectItem={(id) => {
        setActiveTab(id)
        setError(null)
      }}
      onLogout={onLogout}
    >
      {activeTab === 'property-search' ? (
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
                  onToggleWishlist={(p) => void handleToggleWishlist(p)}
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
                  onToggleWishlist={(p) => void handleToggleWishlist(p)}
                />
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
