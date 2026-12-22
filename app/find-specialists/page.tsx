import SpecialistSearch from "@/components/specialist-search";
import {
  parseSpecialistFilters,
  SPECIALIST_DEPARTMENTS,
} from "@/lib/specialists";

const departments: string[] = [...SPECIALIST_DEPARTMENTS];

interface FindSpecialistsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function FindSpecialistsPage({
  searchParams,
}: FindSpecialistsPageProps) {
  const params = (await searchParams) ?? {};
  const { filters, page } = parseSpecialistFilters(params);

  if (filters.department && !departments.includes(filters.department)) {
    filters.department = "";
  }

  const queryKey = JSON.stringify([
    filters.search,
    filters.department,
    filters.city,
    filters.minFee,
    filters.maxFee,
    filters.sort,
    page,
  ]);

  return (
    <main className="min-h-screen bg-white">
      <SpecialistSearch
        key={queryKey}
        departments={departments}
        initialFilters={filters}
        initialPage={page}
      />
    </main>
  );
}
