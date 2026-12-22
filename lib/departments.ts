
import { getApiBaseUrl } from "./api-base";

export interface Department {
  _id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  isActive: boolean;
  sortOrder: number;
  verifiedDoctorCount: number;
}

interface DepartmentApiResponse {
  success: boolean;
  message: string;
  data: Department[];
}

export async function getDepartments(): Promise<Department[]> {
  const apiUrl = getApiBaseUrl();

  const response = await fetch(`${apiUrl}/departments`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch departments: ${response.status}`);
  }

  const result: DepartmentApiResponse = await response.json();

  if (!result.success) {
    throw new Error(result.message || "Failed to retrieve departments.");
  }

  return result.data;
}
