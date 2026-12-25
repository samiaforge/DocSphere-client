import { authClient } from "@/lib/auth-client";
import { isSafeProfileImageReference } from "@/lib/image-url";
import type { ApiEnvelope } from "@/types/api";
import type {
  DoctorProfileUpdateInput,
  MyDoctorProfile,
} from "@/types/doctor";

export class DoctorProfileApiError extends Error {
  status: number;
  details: string[];

  constructor(message: string, status: number, details: string[] = []) {
    super(message);
    this.name = "DoctorProfileApiError";
    this.status = status;
    this.details = details;
  }
}

function getApiBaseUrl() {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (!configured) {
    throw new DoctorProfileApiError(
      "NEXT_PUBLIC_API_URL is not configured.",
      0,
    );
  }
  return configured.replace(/\/+$/, "");
}

async function getAuthToken(): Promise<string> {
  const tokenResult = await authClient.token();
  const token = tokenResult.data?.token;

  if (tokenResult.error || !token) {
    throw new DoctorProfileApiError(
      "Your session has expired. Please sign in again.",
      401,
    );
  }

  return token;
}

async function doctorApiRequest<T>(
  path: string,
  options: {
    method?: "GET" | "PATCH";
    body?: unknown;
    signal?: AbortSignal;
  } = {},
): Promise<{ data: T; message: string }> {
  const baseUrl = getApiBaseUrl();
  const token = await getAuthToken();
  const hasBody = options.body !== undefined;

  const response = await fetch(`${baseUrl}${path}`, {
    method: options.method ?? "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      ...(hasBody ? { "Content-Type": "application/json" } : {}),
    },
    body: hasBody ? JSON.stringify(options.body) : undefined,
    cache: "no-store",
    signal: options.signal,
  });

  let result: ApiEnvelope<T> | null = null;
  try {
    result = (await response.json()) as ApiEnvelope<T>;
  } catch {
    result = null;
  }

  if (!response.ok || !result?.success || result.data === undefined) {
    const message =
      typeof result?.message === "string" && result.message.trim()
        ? result.message
        : `Request failed with status ${response.status}.`;
    const details = Array.isArray(result?.errors)
      ? result.errors.filter((item): item is string => typeof item === "string")
      : [];

    throw new DoctorProfileApiError(message, response.status, details);
  }

  return {
    data: result.data,
    message: typeof result.message === "string" ? result.message : "",
  };
}

export function fetchMyDoctorProfile(signal?: AbortSignal) {
  return doctorApiRequest<MyDoctorProfile>("/specialists/me", { signal });
}

export function updateMyDoctorProfile(payload: DoctorProfileUpdateInput) {
  return doctorApiRequest<MyDoctorProfile>("/specialists/me", {
    method: "PATCH",
    body: payload,
  });
}

/**
 * Persists an already uploaded image URL in the doctor profile's
 * `profileImagePath` field without touching any other profile field.
 */
export function updateMyDoctorProfileImage(profileImagePath: string) {
  return doctorApiRequest<{ profileImagePath?: string | null }>(
    "/specialists/me",
    {
      method: "PATCH",
      body: { profileImagePath },
    },
  );
}

/**
 * Persists an already uploaded medical license/certificate URL in the doctor
 * profile's `medicalLicenseUrl` field without touching any other field.
 */
export function updateMyDoctorProfileMedicalLicenseUrl(
  medicalLicenseUrl: string,
) {
  return doctorApiRequest<{ medicalLicenseUrl?: string | null }>(
    "/specialists/me",
    {
      method: "PATCH",
      body: { medicalLicenseUrl },
    },
  );
}

export function isAbortError(error: unknown) {
  return (
    (error instanceof DOMException && error.name === "AbortError") ||
    (error instanceof Error && error.name === "AbortError")
  );
}

export function errorMessage(error: unknown, fallback: string) {
  if (error instanceof DoctorProfileApiError) {
    return error.details.length > 0
      ? `${error.message} ${error.details.join(" ")}`
      : error.message;
  }
  return error instanceof Error && error.message.trim()
    ? error.message
    : fallback;
}

export interface DoctorProfileFormValues {
  specialtyTitle: string;
  qualifications: string;
  yearsOfExperience: string;
  professionalDescription: string;
  consultationFeeBDT: string;
  medicalLicenseNumber: string;
  city: string;
  clinicAffiliation: string;
  profileImagePath: string;
}

export type DoctorProfileFieldErrors = Partial<
  Record<keyof DoctorProfileFormValues, string>
>;

export const DOCTOR_LICENSE_PATTERN = /^[A-Z0-9\- /]+$/;

export function normalizeLicenseNumber(value: string) {
  return value.trim().toUpperCase().replace(/\s+/g, " ");
}

export function isSafeProfileImagePath(value: string) {
  return isSafeProfileImageReference(value);
}

export function parseQualifications(value: string) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function toDoctorProfileFormValues(
  profile: MyDoctorProfile,
): DoctorProfileFormValues {
  return {
    specialtyTitle: profile.specialtyTitle ?? "",
    qualifications: (profile.qualifications ?? []).join(", "),
    yearsOfExperience: String(profile.yearsOfExperience ?? ""),
    professionalDescription: profile.professionalDescription ?? "",
    consultationFeeBDT: String(profile.consultationFeeBDT ?? ""),
    medicalLicenseNumber: profile.medicalLicenseNumber ?? "",
    city: profile.city ?? "",
    clinicAffiliation: profile.clinicAffiliation ?? "",
    profileImagePath: profile.profileImagePath ?? "",
  };
}

export function validateDoctorProfileForm(
  values: DoctorProfileFormValues,
): DoctorProfileFieldErrors {
  const errors: DoctorProfileFieldErrors = {};

  const specialty = values.specialtyTitle.trim();
  if (specialty.length < 2 || specialty.length > 120) {
    errors.specialtyTitle = "Specialty title must be between 2 and 120 characters.";
  }

  const qualifications = parseQualifications(values.qualifications);
  if (qualifications.length === 0) {
    errors.qualifications = "Add at least one qualification.";
  } else if (qualifications.some((item) => item.length < 2 || item.length > 120)) {
    errors.qualifications = "Each qualification must be between 2 and 120 characters.";
  }

  const experienceRaw = values.yearsOfExperience.trim();
  const experience = Number(experienceRaw);
  if (!experienceRaw) {
    errors.yearsOfExperience = "Years of experience is required.";
  } else if (!Number.isInteger(experience) || experience < 0 || experience > 80) {
    errors.yearsOfExperience = "Enter a whole number between 0 and 80.";
  }

  const description = values.professionalDescription.trim();
  if (description.length < 20 || description.length > 2000) {
    errors.professionalDescription =
      "Professional description must be between 20 and 2000 characters.";
  }

  const feeRaw = values.consultationFeeBDT.trim();
  const fee = Number(feeRaw);
  if (!feeRaw) {
    errors.consultationFeeBDT = "Consultation fee is required.";
  } else if (!Number.isFinite(fee) || fee < 0 || fee > 100000) {
    errors.consultationFeeBDT = "Enter a fee between 0 and 100000 BDT.";
  }

  const license = normalizeLicenseNumber(values.medicalLicenseNumber);
  if (license.length < 5 || license.length > 50) {
    errors.medicalLicenseNumber =
      "License number must be between 5 and 50 characters.";
  } else if (!DOCTOR_LICENSE_PATTERN.test(license)) {
    errors.medicalLicenseNumber =
      "Use only letters, numbers, spaces, hyphens or slashes.";
  }

  const city = values.city.trim();
  if (city.length < 2 || city.length > 80) {
    errors.city = "City must be between 2 and 80 characters.";
  }

  const clinic = values.clinicAffiliation.trim();
  if (clinic.length > 0 && (clinic.length < 2 || clinic.length > 160)) {
    errors.clinicAffiliation =
      "Clinic affiliation must be between 2 and 160 characters.";
  }

  const imagePath = values.profileImagePath.trim();
  if (imagePath && !isSafeProfileImagePath(imagePath)) {
    errors.profileImagePath =
      "Use a public image path such as /doctors/your-name.jpg.";
  }

  return errors;
}

export function buildDoctorProfileUpdateInput(
  values: DoctorProfileFormValues,
): DoctorProfileUpdateInput {
  const input: DoctorProfileUpdateInput = {
    specialtyTitle: values.specialtyTitle.trim(),
    qualifications: parseQualifications(values.qualifications),
    yearsOfExperience: Number(values.yearsOfExperience),
    professionalDescription: values.professionalDescription.trim(),
    consultationFeeBDT: Number(values.consultationFeeBDT),
    medicalLicenseNumber: normalizeLicenseNumber(values.medicalLicenseNumber),
    city: values.city.trim(),
  };

  const imagePath = values.profileImagePath.trim();
  if (imagePath) input.profileImagePath = imagePath;

  const clinic = values.clinicAffiliation.trim();
  if (clinic) input.clinicAffiliation = clinic;

  return input;
}
