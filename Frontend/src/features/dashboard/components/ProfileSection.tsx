import { useState, type FormEvent } from 'react'
import { useAuth } from '../../../hooks/useAuth'
import './ProfileSection.css'

interface ProfileSectionProps {
  mode: 'onboarding' | 'view'
  accentColor: string
  onCompleted?: () => void
}

export function ProfileSection({
  mode,
  accentColor,
  onCompleted,
}: ProfileSectionProps) {
  const { user, updateUserProfile } = useAuth()
  const [isEditing, setIsEditing] = useState(mode === 'onboarding')
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const [name, setName] = useState(user?.name ?? '')
  const [phone, setPhone] = useState(user?.phone ?? '')
  const [alternatePhone, setAlternatePhone] = useState(
    user?.alternatePhone ?? ''
  )
  const [address, setAddress] = useState(user?.address ?? '')
  const [city, setCity] = useState(user?.city ?? '')
  const [stateName, setStateName] = useState(user?.state ?? '')
  const [pincode, setPincode] = useState(user?.pincode ?? '')
  const [companyName, setCompanyName] = useState(user?.companyName ?? '')
  const [occupation, setOccupation] = useState(user?.occupation ?? '')
  const [bio, setBio] = useState(user?.bio ?? '')

  if (!user) return null

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    if (!name.trim() || !phone.trim() || !address.trim() || !city.trim() || !stateName.trim() || !pincode.trim()) {
      setError('Please fill in all required profile fields.')
      return
    }

    setIsSaving(true)
    try {
      await updateUserProfile({
        name: name.trim(),
        phone: phone.trim(),
        alternatePhone: alternatePhone.trim() || undefined,
        address: address.trim(),
        city: city.trim(),
        state: stateName.trim(),
        pincode: pincode.trim(),
        companyName: user.role === 'Owner' ? companyName.trim() || undefined : undefined,
        occupation: user.role === 'Tenant' ? occupation.trim() || undefined : undefined,
        bio: bio.trim() || undefined,
      })
      setSuccess('Profile information saved successfully.')
      if (mode === 'onboarding') {
        onCompleted?.()
      } else {
        setIsEditing(false)
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to save profile details.'
      )
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <section className="profile-card" aria-label="Profile">
      <div className="profile-card__header">
        <div>
          <h2>
            {mode === 'onboarding'
              ? 'Complete Your Profile'
              : `${user.role} Profile`}
          </h2>
          <p>
            {mode === 'onboarding'
              ? 'Welcome to RentEase! Please complete your basic profile details to continue.'
              : 'Your saved profile information is shown below.'}
          </p>
        </div>

        {mode === 'view' && !isEditing && (
          <button
            type="button"
            className="profile-edit-btn"
            style={{ color: accentColor, borderColor: accentColor }}
            onClick={() => {
              setIsEditing(true)
              setError(null)
              setSuccess(null)
            }}
          >
            Edit Profile
          </button>
        )}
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

      {isEditing || mode === 'onboarding' ? (
        <form onSubmit={handleSubmit} noValidate>
          <div className="profile-form__grid">
            <div className="profile-form__field">
              <label htmlFor="profile-name">Full Name</label>
              <input
                id="profile-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="profile-form__field">
              <label htmlFor="profile-email">Email</label>
              <input
                id="profile-email"
                type="email"
                value={user.email}
                disabled
              />
            </div>

            <div className="profile-form__field">
              <label htmlFor="profile-phone">Phone Number</label>
              <input
                id="profile-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>

            <div className="profile-form__field">
              <label htmlFor="profile-alt-phone">
                Alternate Phone (Optional)
              </label>
              <input
                id="profile-alt-phone"
                type="tel"
                placeholder="Optional backup number"
                value={alternatePhone}
                onChange={(e) => setAlternatePhone(e.target.value)}
              />
            </div>

            {user.role === 'Owner' && (
              <div className="profile-form__field profile-form__field--full">
                <label htmlFor="profile-company">Property / Company Name</label>
                <input
                  id="profile-company"
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                />
              </div>
            )}

            {user.role === 'Tenant' && (
              <div className="profile-form__field profile-form__field--full">
                <label htmlFor="profile-occupation">Occupation</label>
                <input
                  id="profile-occupation"
                  type="text"
                  value={occupation}
                  onChange={(e) => setOccupation(e.target.value)}
                />
              </div>
            )}

            <div className="profile-form__field profile-form__field--full">
              <label htmlFor="profile-address">Address</label>
              <input
                id="profile-address"
                type="text"
                placeholder="House/Flat No., Street, Area"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
              />
            </div>

            <div className="profile-form__field">
              <label htmlFor="profile-city">City</label>
              <input
                id="profile-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                required
              />
            </div>

            <div className="profile-form__field">
              <label htmlFor="profile-state">State</label>
              <input
                id="profile-state"
                type="text"
                placeholder="e.g. Maharashtra"
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                required
              />
            </div>

            <div className="profile-form__field">
              <label htmlFor="profile-pincode">Pincode</label>
              <input
                id="profile-pincode"
                type="text"
                placeholder="e.g. 411001"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                required
              />
            </div>

            <div className="profile-form__field profile-form__field--full">
              <label htmlFor="profile-bio">About / Bio (Optional)</label>
              <textarea
                id="profile-bio"
                rows={3}
                placeholder="Brief details about yourself..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />
            </div>
          </div>

          <div className="profile-form__actions">
            {mode === 'view' && (
              <button
                type="button"
                className="profile-edit-btn"
                style={{ color: '#475569', borderColor: '#cbd5e1' }}
                onClick={() => setIsEditing(false)}
                disabled={isSaving}
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              className="profile-save-btn"
              style={{ backgroundColor: accentColor }}
              disabled={isSaving}
            >
              {isSaving
                ? 'Saving...'
                : mode === 'onboarding'
                  ? 'Save & Continue'
                  : 'Save Profile'}
            </button>
          </div>
        </form>
      ) : (
        <div className="profile-grid">
          <div className="profile-item">
            <span className="profile-item__label">Full Name</span>
            <span className="profile-item__value">{user.name}</span>
          </div>
          <div className="profile-item">
            <span className="profile-item__label">Email</span>
            <span className="profile-item__value">{user.email}</span>
          </div>
          <div className="profile-item">
            <span className="profile-item__label">Role</span>
            <span className="profile-item__value">{user.role}</span>
          </div>
          <div className="profile-item">
            <span className="profile-item__label">Phone Number</span>
            <span className="profile-item__value">{user.phone || '—'}</span>
          </div>
          {user.alternatePhone && (
            <div className="profile-item">
              <span className="profile-item__label">Alternate Phone</span>
              <span className="profile-item__value">{user.alternatePhone}</span>
            </div>
          )}
          {user.role === 'Owner' && (
            <div className="profile-item">
              <span className="profile-item__label">Property / Company</span>
              <span className="profile-item__value">
                {user.companyName || '—'}
              </span>
            </div>
          )}
          {user.role === 'Tenant' && (
            <div className="profile-item">
              <span className="profile-item__label">Occupation</span>
              <span className="profile-item__value">
                {user.occupation || '—'}
              </span>
            </div>
          )}
          <div className="profile-item profile-item--full">
            <span className="profile-item__label">Address</span>
            <span className="profile-item__value">{user.address || '—'}</span>
          </div>
          <div className="profile-item">
            <span className="profile-item__label">City</span>
            <span className="profile-item__value">{user.city || '—'}</span>
          </div>
          <div className="profile-item">
            <span className="profile-item__label">State</span>
            <span className="profile-item__value">{user.state || '—'}</span>
          </div>
          <div className="profile-item">
            <span className="profile-item__label">Pincode</span>
            <span className="profile-item__value">{user.pincode || '—'}</span>
          </div>
          {user.bio && (
            <div className="profile-item profile-item--full">
              <span className="profile-item__label">About / Bio</span>
              <span className="profile-item__value">{user.bio}</span>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
