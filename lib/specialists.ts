export const SPECIALIST_DEPARTMENTS = [
  "Cardiology",
  "Dermatology",
  "Neurology",
  "Orthopedics",
  "Pediatrics",
  "General Medicine",
] as const;

export const SPECIALIST_SORTS = [
  { value: "fee_asc", label: "Fee: Low to High" },
  { value: "fee_desc", label: "Fee: High to Low" },
  { value: "experience_desc", label: "Experience: Most Experienced" },
  { value: "newest", label: "Newest First" },
] as const;

export type SpecialistSort = (typeof SPECIALIST_SORTS)[number]["value"];

export const DEFAULT_SPECIALIST_SORT: SpecialistSort = "fee_asc";
export const SPECIALIST_PAGE_SIZE = 9;

export interface SpecialistFilters {
  search: string;
  department: string;
  city: string;
  minFee: string;
  maxFee: string;
  sort: SpecialistSort;
}

export const DEFAULT_SPECIALIST_FILTERS: SpecialistFilters = {
  search: "",
  department: "",
  city: "",
  minFee: "",
  maxFee: "",
  sort: DEFAULT_SPECIALIST_SORT,
};

export interface SpecialistQuery {
  search?: string;
  department?: string;
  city?: string;
  minFee?: string | number;
  maxFee?: string | number;
  verified?: boolean;
  sort?: SpecialistSort;
  page?: number;
  limit?: number;
}

export interface Specialist {
  _id: string;
  department: string;
  specialtyTitle: string;
  qualifications: string[];
  yearsOfExperience: number;
  professionalDescription: string;
  consultationFeeBDT: number;
  profileImagePath?: string;
  city: string;
  clinicAffiliation?: string;
  profileCompleted: boolean;
  applicationStatus: string;
  isVerifiedBadge: boolean;
  accountStatus: string;
  createdAt: string;
  updatedAt: string;
  name: string | null;
}

export interface SpecialistListMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface SpecialistListResult {
  data: Specialist[];
  meta: SpecialistListMeta;
}

interface SpecialistApiResponse {
  success: boolean;
  message?: string;
  data: Specialist[];
  meta: SpecialistListMeta;
  errors?: string[];
}

const SORT_VALUES = new Set<string>(
  SPECIALIST_SORTS.map((option) => option.value),
);

export function isSpecialistSort(value: unknown): value is SpecialistSort {
  return typeof value === "string" && SORT_VALUES.has(value);
}

export function parseSpecialistFilters(
  params: Record<string, string | string[] | undefined>,
): { filters: SpecialistFilters; page: number } {
  const getValue = (key: string) => {
    const value = params[key];
    return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
  };

  const normalizeFee = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return "";
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) && parsed >= 0 ? trimmed : "";
  };

  const search = (getValue("search") || getValue("specialty")).trim();
  const rawSort = getValue("sort").trim();
  const rawPage = Number(getValue("page"));

  return {
    filters: {
      search,
      department: getValue("department").trim(),
      city: getValue("city").trim(),
      minFee: normalizeFee(getValue("minFee")),
      maxFee: normalizeFee(getValue("maxFee")),
      sort: isSpecialistSort(rawSort) ? rawSort : DEFAULT_SPECIALIST_SORT,
    },
    page: Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1,
  };
}

export function buildSpecialistQueryParams(
  query: SpecialistQuery,
): URLSearchParams {
  const params = new URLSearchParams();

  const search = query.search?.trim();
  if (search) params.set("search", search);

  const department = query.department?.trim();
  if (department) params.set("department", department);

  const city = query.city?.trim();
  if (city) params.set("city", city);

  if (query.minFee !== undefined && query.minFee !== "") {
    const minFee = String(query.minFee).trim();
    if (minFee) params.set("minFee", minFee);
  }

  if (query.maxFee !== undefined && query.maxFee !== "") {
    const maxFee = String(query.maxFee).trim();
    if (maxFee) params.set("maxFee", maxFee);
  }

  if (query.sort) params.set("sort", query.sort);

  if (query.verified !== undefined) {
    params.set("verified", String(query.verified));
  }

  if (query.page !== undefined) params.set("page", String(query.page));
  if (query.limit !== undefined) params.set("limit", String(query.limit));

  return params;
}

export async function getSpecialists(
  query: SpecialistQuery,
  init?: RequestInit,
): Promise<SpecialistListResult> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "");

  if (!apiUrl) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  }

  const queryString = buildSpecialistQueryParams(query).toString();
  const response = await fetch(
    `${apiUrl}/specialists${queryString ? `?${queryString}` : ""}`,
    {
      cache: "no-store",
      ...init,
    },
  );

  let result: Partial<SpecialistApiResponse> | null = null;
  try {
    result = await response.json();
  } catch {
    result = null;
  }

  if (!response.ok || !result?.success) {
    const message =
      typeof result?.message === "string" && result.message.trim()
        ? result.message
        : `Failed to fetch specialists: ${response.status}`;
    const details = Array.isArray(result?.errors)
      ? result.errors.filter((item): item is string => typeof item === "string")
      : [];

    throw new Error(details.length > 0 ? `${message} ${details.join(" ")}` : message);
  }

  if (!Array.isArray(result.data) || !result.meta) {
    throw new Error("Invalid specialists response.");
  }

  return { data: result.data, meta: result.meta };
}
