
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
