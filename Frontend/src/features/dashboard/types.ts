export interface PropertyItem {
  id: number
  title: string
  propertyType: string
  location: string
  city: string
  rentAmount: number
  securityDeposit?: number | null
  bedrooms: number
  bathrooms: number
  areaSqft?: number | null
  furnishing?: string | null
  facilities: string[]
  description: string
  images: string[]
  ownerId: number
  ownerName: string
  ownerEmail: string
  ownerPhone?: string | null
  availabilityStatus?: 'Available' | 'Not Available'
  createdAt: string
}

export interface CreatePropertyPayload {
  title: string
  propertyType: string
  location: string
  city: string
  rentAmount: number
  securityDeposit?: number
  bedrooms: number
  bathrooms: number
  areaSqft?: number
  furnishing?: string
  facilities: string[]
  description: string
  images: string[]
}

export const PROPERTY_TYPES = [
  'Bungalow',
  'Apartment',
  'Villa',
  'Independent House',
  'Studio',
  'Penthouse',
] as const

export const FURNISHING_OPTIONS = [
  'Furnished',
  'Semi-Furnished',
  'Unfurnished',
] as const

export const FACILITY_OPTIONS = [
  'Wi-Fi',
  'Parking',
  'Air Conditioning',
  'Power Backup',
  '24/7 Security',
  'Water Supply',
  'Garden',
  'Gym',
  'Swimming Pool',
  'Pet Friendly',
] as const

export type RentalRequestStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED'

export interface RentalRequestItem {
  id: number
  propertyId: number
  propertyTitle: string
  propertyType: string
  propertyLocation: string
  propertyCity: string
  rentAmount: number
  ownerId: number
  ownerName: string
  ownerEmail: string
  tenantId: number
  tenantName: string
  tenantEmail: string
  tenantPhone?: string | null
  moveInDate: string
  message?: string | null
  status: RentalRequestStatus
  createdAt: string
  updatedAt: string
}

export interface CreateRentalRequestPayload {
  propertyId: number
  moveInDate: string
  message?: string
}
