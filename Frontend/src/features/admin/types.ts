import type { AuthUser } from '../auth/types'
import type { PropertyItem, RentalRequestItem } from '../dashboard/types'

export interface AdminUserItem {
  id: number
  name: string
  email: string
  role: 'Owner' | 'Tenant' | 'Public'
  phone?: string | null
  city?: string | null
  companyName?: string | null
  occupation?: string | null
  address?: string | null
  state?: string | null
  pincode?: string | null
  profileCompleted: boolean
  verificationStatus: 'PENDING' | 'APPROVED' | 'REJECTED'
  accountStatus: 'ACTIVE' | 'SUSPENDED'
  createdAt: string
}

export interface AdminPropertyItem {
  property: PropertyItem
  approvalStatus: 'PENDING' | 'APPROVED' | 'REJECTED'
}

export interface PaymentItem {
  id: number
  bookingId?: number | null
  propertyTitle: string
  tenantName: string
  ownerName: string
  amount: number
  commissionAmount: number
  paymentMethod: string
  transactionRef: string
  status: 'PAID' | 'PENDING' | 'FAILED'
  createdAt: string
}

export interface CommissionSummary {
  commissionRate: number
  totalVolume: number
  totalEarnings: number
  records: PaymentItem[]
}

export interface ReviewItem {
  id: number
  propertyTitle: string
  reviewerName: string
  reviewerRole: string
  rating: number
  comment: string
  status: 'APPROVED' | 'HIDDEN'
  createdAt: string
}

export interface ComplaintItem {
  id: number
  reporterName: string
  reporterEmail: string
  reporterRole: string
  subject: string
  description: string
  status: 'OPEN' | 'IN_REVIEW' | 'RESOLVED'
  adminNote?: string | null
  createdAt: string
}

export interface NotificationItem {
  id: number
  title: string
  message: string
  targetAudience: string
  sentBy: string
  createdAt: string
}

export interface PlatformSettingsData {
  id: number
  platformName: string
  supportEmail: string
  commissionRate: number
  maintenanceMode: boolean
}

export interface AdminDashboardData {
  totalUsers: number
  totalOwners: number
  totalTenants: number
  totalPublic: number
  totalProperties: number
  pendingOwnerVerifications: number
  totalBookings: number
  activeBookings: number
  pendingBookings: number
  completedBookings: number
  totalRevenue: number
  totalCommission: number
  pendingPayments: number
  totalComplaints: number
  recentBookings: RentalRequestItem[]
  recentActivity: Array<{ type: string; detail: string; time: string }>
}

export interface AdminSettingsResponse {
  settings: PlatformSettingsData
  admin: AuthUser
}
