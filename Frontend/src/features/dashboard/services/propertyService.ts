import { API_BASE_URL } from '../../../config/api'
import { getStoredToken } from '../../../services/storage/authStorage'
import type {
  CreatePropertyPayload,
  CreateRentalRequestPayload,
  PropertyItem,
  RentalRequestItem,
} from '../types'

async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { message?: string }
    if (data?.message) return data.message
  } catch {
    // ignore JSON parse failure
  }
  return `Request failed with status ${response.status}.`
}

function getAuthHeaders(): HeadersInit {
  const token = getStoredToken()
  if (!token) {
    throw new Error('You must be logged in to perform this action.')
  }
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  }
}

export async function createProperty(
  payload: CreatePropertyPayload
): Promise<PropertyItem> {
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}/api/properties`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    })
  } catch {
    throw new Error(
      `Cannot connect to the RentEase backend server (${API_BASE_URL}). Please make sure the Backend is running.`
    )
  }

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response))
  }

  return (await response.json()) as PropertyItem
}

export async function fetchAllProperties(): Promise<PropertyItem[]> {
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}/api/properties`, {
      headers: getAuthHeaders(),
    })
  } catch {
    throw new Error(
      `Cannot connect to the RentEase backend server (${API_BASE_URL}). Please make sure the Backend is running.`
    )
  }

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response))
  }

  return (await response.json()) as PropertyItem[]
}

export async function fetchOwnerProperties(): Promise<PropertyItem[]> {
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}/api/properties/owner`, {
      headers: getAuthHeaders(),
    })
  } catch {
    throw new Error(
      `Cannot connect to the RentEase backend server (${API_BASE_URL}). Please make sure the Backend is running.`
    )
  }

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response))
  }

  return (await response.json()) as PropertyItem[]
}

export async function updateOwnerProperty(
  propertyId: number,
  payload: CreatePropertyPayload
): Promise<PropertyItem> {
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}/api/properties/${propertyId}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    })
  } catch {
    throw new Error(
      `Cannot connect to the RentEase backend server (${API_BASE_URL}). Please make sure the Backend is running.`
    )
  }

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response))
  }

  return (await response.json()) as PropertyItem
}

export async function updatePropertyAvailability(
  propertyId: number,
  available: boolean
): Promise<PropertyItem> {
  let response: Response
  try {
    response = await fetch(
      `${API_BASE_URL}/api/properties/${propertyId}/availability`,
      {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({ available }),
      }
    )
  } catch {
    throw new Error(
      `Cannot connect to the RentEase backend server (${API_BASE_URL}). Please make sure the Backend is running.`
    )
  }

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response))
  }

  return (await response.json()) as PropertyItem
}

export async function deleteOwnerProperty(propertyId: number): Promise<void> {
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}/api/properties/${propertyId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    })
  } catch {
    throw new Error(
      `Cannot connect to the RentEase backend server (${API_BASE_URL}). Please make sure the Backend is running.`
    )
  }

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response))
  }
}

export async function fetchWishlist(): Promise<PropertyItem[]> {
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}/api/wishlist`, {
      headers: getAuthHeaders(),
    })
  } catch {
    throw new Error(
      `Cannot connect to the RentEase backend server (${API_BASE_URL}). Please make sure the Backend is running.`
    )
  }

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response))
  }

  return (await response.json()) as PropertyItem[]
}

export async function fetchWishlistIds(): Promise<number[]> {
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}/api/wishlist/ids`, {
      headers: getAuthHeaders(),
    })
  } catch {
    throw new Error(
      `Cannot connect to the RentEase backend server (${API_BASE_URL}). Please make sure the Backend is running.`
    )
  }

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response))
  }

  return (await response.json()) as number[]
}

export async function addToWishlist(propertyId: number): Promise<void> {
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}/api/wishlist/${propertyId}`, {
      method: 'POST',
      headers: getAuthHeaders(),
    })
  } catch {
    throw new Error(
      `Cannot connect to the RentEase backend server (${API_BASE_URL}). Please make sure the Backend is running.`
    )
  }

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response))
  }
}

export async function removeFromWishlist(propertyId: number): Promise<void> {
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}/api/wishlist/${propertyId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    })
  } catch {
    throw new Error(
      `Cannot connect to the RentEase backend server (${API_BASE_URL}). Please make sure the Backend is running.`
    )
  }

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response))
  }
}

export async function createRentalRequest(
  payload: CreateRentalRequestPayload
): Promise<RentalRequestItem> {
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}/api/rental-requests`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    })
  } catch {
    throw new Error(
      `Cannot connect to the RentEase backend server (${API_BASE_URL}). Please make sure the Backend is running.`
    )
  }

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response))
  }

  return (await response.json()) as RentalRequestItem
}

export async function fetchTenantRentalRequests(): Promise<RentalRequestItem[]> {
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}/api/rental-requests/tenant`, {
      headers: getAuthHeaders(),
    })
  } catch {
    throw new Error(
      `Cannot connect to the RentEase backend server (${API_BASE_URL}). Please make sure the Backend is running.`
    )
  }

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response))
  }

  return (await response.json()) as RentalRequestItem[]
}

export async function fetchOwnerRentalRequests(): Promise<RentalRequestItem[]> {
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}/api/rental-requests/owner`, {
      headers: getAuthHeaders(),
    })
  } catch {
    throw new Error(
      `Cannot connect to the RentEase backend server (${API_BASE_URL}). Please make sure the Backend is running.`
    )
  }

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response))
  }

  return (await response.json()) as RentalRequestItem[]
}

export async function updateRentalRequestStatus(
  requestId: number,
  status: 'ACCEPTED' | 'REJECTED'
): Promise<RentalRequestItem> {
  let response: Response
  try {
    response = await fetch(
      `${API_BASE_URL}/api/rental-requests/${requestId}/status`,
      {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({ status }),
      }
    )
  } catch {
    throw new Error(
      `Cannot connect to the RentEase backend server (${API_BASE_URL}). Please make sure the Backend is running.`
    )
  }

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response))
  }

  return (await response.json()) as RentalRequestItem
}
