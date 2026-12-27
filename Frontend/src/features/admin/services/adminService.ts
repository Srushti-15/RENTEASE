import { API_BASE_URL } from '../../../config/api'
import { getStoredToken } from '../../../services/storage/authStorage'
import type { RentalRequestItem } from '../../dashboard/types'
import type {
  AdminDashboardData,
  AdminPropertyItem,
  AdminSettingsResponse,
  AdminUserItem,
  CommissionSummary,
  ComplaintItem,
  NotificationItem,
  PaymentItem,
  ReviewItem,
} from '../types'

async function adminFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getStoredToken()
  if (!token) {
    throw new Error('Admin session expired. Please login again.')
  }

  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...(init?.headers ?? {}),
      },
    })
  } catch {
    throw new Error(
      `Cannot connect to the RentEase backend server (${API_BASE_URL}).`
    )
  }

  if (!response.ok) {
    let msg = `Request failed with status ${response.status}.`
    try {
      const err = (await response.json()) as { message?: string }
      if (err?.message) msg = err.message
    } catch {
      // ignore
    }
    throw new Error(msg)
  }

  if (response.status === 204) {
    return undefined as T
  }
  return (await response.json()) as T
}

export const fetchAdminDashboard = () =>
  adminFetch<AdminDashboardData>('/api/admin/dashboard')

export const fetchAdminUsers = () =>
  adminFetch<AdminUserItem[]>('/api/admin/users')

export const updateAdminUserStatus = (
  userId: number,
  status: 'ACTIVE' | 'SUSPENDED'
) =>
  adminFetch<AdminUserItem>(`/api/admin/users/${userId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })

export const deleteAdminUser = (userId: number) =>
  adminFetch<void>(`/api/admin/users/${userId}`, { method: 'DELETE' })

export const fetchAdminOwners = () =>
  adminFetch<AdminUserItem[]>('/api/admin/owners')

export const updateOwnerVerification = (
  ownerId: number,
  status: 'APPROVED' | 'REJECTED' | 'PENDING'
) =>
  adminFetch<AdminUserItem>(`/api/admin/owners/${ownerId}/verification`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })

export const fetchAdminProperties = () =>
  adminFetch<AdminPropertyItem[]>('/api/admin/properties')

export const updatePropertyApproval = (
  propertyId: number,
  status: 'APPROVED' | 'REJECTED' | 'PENDING'
) =>
  adminFetch<AdminPropertyItem>(`/api/admin/properties/${propertyId}/approval`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })

export const deleteAdminProperty = (propertyId: number) =>
  adminFetch<void>(`/api/admin/properties/${propertyId}`, { method: 'DELETE' })

export const fetchAdminBookings = () =>
  adminFetch<RentalRequestItem[]>('/api/admin/bookings')

export const updateAdminBookingStatus = (
  bookingId: number,
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED'
) =>
  adminFetch<RentalRequestItem>(`/api/admin/bookings/${bookingId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })

export const fetchAdminPayments = () =>
  adminFetch<PaymentItem[]>('/api/admin/payments')

export const createAdminPayment = (payload: {
  propertyTitle: string
  tenantName: string
  ownerName: string
  amount: number
  paymentMethod: string
  status: 'PAID' | 'PENDING' | 'FAILED'
}) =>
  adminFetch<PaymentItem>('/api/admin/payments', {
    method: 'POST',
    body: JSON.stringify(payload),
  })

export const updateAdminPaymentStatus = (
  paymentId: number,
  status: 'PAID' | 'PENDING' | 'FAILED'
) =>
  adminFetch<PaymentItem>(`/api/admin/payments/${paymentId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })

export const fetchAdminCommissions = () =>
  adminFetch<CommissionSummary>('/api/admin/commissions')

export const fetchAdminReviews = () =>
  adminFetch<ReviewItem[]>('/api/admin/reviews')

export const createAdminReview = (payload: {
  propertyTitle: string
  reviewerName: string
  reviewerRole: string
  rating: number
  comment: string
}) =>
  adminFetch<ReviewItem>('/api/admin/reviews', {
    method: 'POST',
    body: JSON.stringify(payload),
  })

export const updateAdminReviewStatus = (
  reviewId: number,
  status: 'APPROVED' | 'HIDDEN'
) =>
  adminFetch<ReviewItem>(`/api/admin/reviews/${reviewId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })

export const deleteAdminReview = (reviewId: number) =>
  adminFetch<void>(`/api/admin/reviews/${reviewId}`, { method: 'DELETE' })

export const fetchAdminComplaints = () =>
  adminFetch<ComplaintItem[]>('/api/admin/complaints')

export const createAdminComplaint = (payload: {
  reporterName: string
  reporterEmail: string
  reporterRole: string
  subject: string
  description: string
}) =>
  adminFetch<ComplaintItem>('/api/admin/complaints', {
    method: 'POST',
    body: JSON.stringify(payload),
  })

export const updateAdminComplaint = (
  complaintId: number,
  payload: { status: 'OPEN' | 'IN_REVIEW' | 'RESOLVED'; adminNote?: string }
) =>
  adminFetch<ComplaintItem>(`/api/admin/complaints/${complaintId}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })

export const fetchAdminNotifications = () =>
  adminFetch<NotificationItem[]>('/api/admin/notifications')

export const sendAdminNotification = (payload: {
  title: string
  message: string
  targetAudience: string
}) =>
  adminFetch<NotificationItem>('/api/admin/notifications', {
    method: 'POST',
    body: JSON.stringify(payload),
  })

export const fetchAdminSettings = () =>
  adminFetch<AdminSettingsResponse>('/api/admin/settings')

export const updateAdminSettings = (payload: {
  platformName: string
  supportEmail: string
  commissionRate: number
  maintenanceMode: boolean
  adminName: string
  adminPhone: string
  adminDepartment: string
}) =>
  adminFetch<AdminSettingsResponse>('/api/admin/settings', {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
