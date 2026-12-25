export type ApplicationStatus = "pending" | "approved" | "rejected"

export type AccountState = "active" | "inactive"

export type BadgeStatus =
  ApplicationStatus | AccountState | "banned" | "unknown"

export type ReviewMode = "approve" | "reject"

export type ActionName = ReviewMode | "suspend" | "reactivate" | "verification"

export interface DoctorListItem {
  _id: string
  userId: string
  name: string | null
  email: string | null
  profileImage: string | null
  profileImagePath?: string | null
  department: string
  specialtyTitle: string
  medicalLicenseNumber: string
  consultationFeeBDT: number
  clinicAffiliation: string | null
  city: string
  profileCompleted: boolean
  applicationStatus: ApplicationStatus
  createdAt: string
}

export interface AdminReview {
  reviewedByUserId?: string
  reviewedAt?: string
  reviewNote?: string
}

export interface DoctorDetail extends Omit<
  DoctorListItem,
  "applicationStatus"
> {
  account: {
    role: string | null
    status: "active" | "banned" | "unknown"
    emailVerified: boolean | null
  }
  qualifications: string[]
  yearsOfExperience: number
  professionalDescription: string
  profileImagePath: string | null
  applicationStatus: ApplicationStatus
  isVerifiedBadge: boolean
  accountStatus: AccountState
  medicalLicenseUrl: string | null
  licenseDocumentRef: string | null
  adminReview: AdminReview | null
  createdAt: string
  updatedAt: string
}
