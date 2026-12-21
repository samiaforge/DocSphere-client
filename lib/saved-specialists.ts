import { authClient } from "@/lib/auth-client";

export interface SavedSpecialist {
  doctorId: string;
  name: string | null;
  specialtyTitle: string;
  department: string;
  profileImagePath: string | null;
  city: string;
  clinicAffiliation: string | null;
  consultationFeeBDT: number;
  isVerifiedBadge: boolean;
  savedAt: string;
}

interface SavedSpecialistStatus {
  saved: boolean;
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: string[];
}

const getApiUrl = (): string => {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "");
  if (!apiUrl) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  }
  return apiUrl;
};

const getToken = async (): Promise<string> => {
  const tokenResult = await authClient.token();
  const token = tokenResult.data?.token;
  if (!token) {
    throw new Error("Please log in as a patient to manage saved specialists.");
  }
  return token;
};

async function request<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const token = await getToken();
  const response = await fetch(`${getApiUrl()}${path}`, {
    ...init,
    headers: {
      ...init?.headers,
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  let result: ApiResponse<T> | null = null;
  try {
    result = (await response.json()) as ApiResponse<T>;
  } catch {
    result = null;
  }

  if (!response.ok || !result?.success) {
    const message =
      typeof result?.message === "string" && result.message.trim()
        ? result.message
        : `Request failed: ${response.status}`;
    const details = Array.isArray(result?.errors)
      ? result.errors.filter((item): item is string => typeof item === "string")
      : [];
    throw new Error(details.length > 0 ? `${message} ${details.join(" ")}` : message);
  }

  return result.data as T;
}

export const fetchSavedSpecialists = (): Promise<SavedSpecialist[]> =>
  request<SavedSpecialist[]>("/saved-specialists");

export const fetchSavedSpecialistStatus = async (
  doctorId: string,
): Promise<boolean> => {
  const data = await request<SavedSpecialistStatus>(
    `/saved-specialists/${encodeURIComponent(doctorId)}/status`,
  );
  return data.saved;
};

export const saveSpecialist = (doctorId: string): Promise<SavedSpecialist> =>
  request<SavedSpecialist>(
    `/saved-specialists/${encodeURIComponent(doctorId)}`,
    { method: "POST" },
  );

export const unsaveSpecialist = (
  doctorId: string,
): Promise<SavedSpecialistStatus> =>
  request<SavedSpecialistStatus>(
    `/saved-specialists/${encodeURIComponent(doctorId)}`,
    { method: "DELETE" },
  );
