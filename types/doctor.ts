export interface DoctorCardData {
  _id: string;
  name: string;
  profileImagePath?: string;
  specialtyTitle: string;
  department: string;
  yearsOfExperience: number;
  consultationFeeBDT: number;
  city: string;
  isVerifiedBadge: boolean;
}

export type DoctorApplicationStatus = "pending" | "approved" | "rejected";

export type DoctorAccountStatus = "active" | "inactive";

export interface DoctorAdminReview {
  reviewedByUserId?: string;
  reviewedAt?: string;
  reviewNote?: string;
}

/**
 * Owner-facing doctor profile returned by `GET /specialists/me`.
 * Admin-controlled lifecycle fields are display-only.
 */
export interface MyDoctorProfile {
  _id: string;
  department: string;
  specialtyTitle: string;
  qualifications: string[];
  yearsOfExperience: number;
  professionalDescription: string;
  consultationFeeBDT: number;
  medicalLicenseNumber: string;
  medicalLicenseUrl?: string | null;
  profileImagePath?: string | null;
  city: string;
  clinicAffiliation?: string | null;
  profileCompleted: boolean;
  applicationStatus: DoctorApplicationStatus;
  isVerifiedBadge: boolean;
  accountStatus: DoctorAccountStatus;
  adminReview?: DoctorAdminReview | null;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Editable subset accepted by `PATCH /specialists/me`.
 * Department and every admin-controlled field are intentionally excluded.
 */
export interface DoctorProfileUpdateInput {
  specialtyTitle: string;
  qualifications: string[];
  yearsOfExperience: number;
  professionalDescription: string;
  consultationFeeBDT: number;
  medicalLicenseNumber: string;
  medicalLicenseUrl?: string;
  city: string;
  profileImagePath?: string;
  clinicAffiliation?: string;
}
