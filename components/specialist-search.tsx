"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  BadgeCheck,
  Briefcase,
  Building2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  MapPin,
  Search,
  RotateCcw,
  SlidersHorizontal,
  UserRound,
} from "lucide-react";

import {
  DEFAULT_SPECIALIST_FILTERS,
  DEFAULT_SPECIALIST_SORT,
  SPECIALIST_PAGE_SIZE,
  SPECIALIST_SORTS,
  buildSpecialistQueryParams,
  getSpecialists,
  type Specialist,
  type SpecialistFilters,
  type SpecialistListMeta,
  type SpecialistSort,
} from "@/lib/specialists";

interface SpecialistSearchProps {
  departments: string[];
  initialFilters: SpecialistFilters;
  initialPage: number;
}

type AppliedQuery = SpecialistFilters & { page: number };

interface SpecialistResults {
  data: Specialist[];
  meta: SpecialistListMeta;
}

function buildPageUrl(query: AppliedQuery) {
  const params = new URLSearchParams();
  const trimmed: SpecialistFilters = {
    search: query.search.trim(),
    department: query.department.trim(),
    city: query.city.trim(),
    minFee: query.minFee.trim(),
    maxFee: query.maxFee.trim(),
    sort: query.sort,
  };

  if (trimmed.search) params.set("search", trimmed.search);
  if (trimmed.department) params.set("department", trimmed.department);
  if (trimmed.city) params.set("city", trimmed.city);
  if (trimmed.minFee) params.set("minFee", trimmed.minFee);
  if (trimmed.maxFee) params.set("maxFee", trimmed.maxFee);
  if (trimmed.sort !== DEFAULT_SPECIALIST_SORT) {
    params.set("sort", trimmed.sort);
  }
  if (query.page > 1) params.set("page", String(query.page));

  const queryString = params.toString();
  return queryString ? `/find-specialists?${queryString}` : "/find-specialists";
}

function toQueryKey(query: AppliedQuery) {
  return buildSpecialistQueryParams({
    search: query.search,
    department: query.department,
    city: query.city,
    minFee: query.minFee,
    maxFee: query.maxFee,
    sort: query.sort,
    page: query.page,
  }).toString();
}

function formatFee(fee: number) {
  return `BDT ${fee.toLocaleString("en-US")}`;
}

function SpecialistAvatar({
  name,
  imagePath,
}: {
  name: string | null;
  imagePath?: string;
}) {
  const [failedPath, setFailedPath] = useState<string | null>(null);
  const displayName = name?.trim() || "Specialist";
  const showImage = Boolean(imagePath) && failedPath !== imagePath;

  if (showImage && imagePath) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- profileImagePath is a root-relative public asset with an initials fallback.
      <img
        src={imagePath}
        alt={displayName}
        width={56}
        height={56}
        className="h-14 w-14 shrink-0 rounded-full border border-[#DCE5ED] object-cover"
        onError={() => setFailedPath(imagePath)}
      />
    );
  }

  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <div
      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#EAF3F8] text-base font-bold text-[#173B5B]"
      aria-hidden="true"
    >
      {initials || <UserRound className="h-5 w-5" />}
    </div>
  );
}

export default function SpecialistSearch({
  departments,
  initialFilters,
  initialPage,
}: SpecialistSearchProps) {
  const router = useRouter();
  const [filters, setFilters] = useState<SpecialistFilters>(initialFilters);
  const [query] = useState<AppliedQuery>(() => ({
    ...initialFilters,
    page: initialPage,
  }));
  const [results, setResults] = useState<SpecialistResults | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const queryKey = toQueryKey(query);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadSpecialists() {
      setLoading(true);
      setError(null);

      try {
        const result = await getSpecialists(
          {
            search: query.search.trim() || undefined,
            department: query.department.trim() || undefined,
            city: query.city.trim() || undefined,
            minFee: query.minFee.trim() || undefined,
            maxFee: query.maxFee.trim() || undefined,
            sort: query.sort,
            page: query.page,
            limit: SPECIALIST_PAGE_SIZE,
          },
          { signal: controller.signal },
        );

        if (!active) return;
        setResults(result);
      } catch (err) {
        if (!active) return;
        setResults(null);
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load specialists. Please try again.",
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    loadSpecialists();

    return () => {
      active = false;
      controller.abort();
    };
  }, [query, reloadToken]);

  function handleChange<K extends keyof SpecialistFilters>(
    field: K,
    value: SpecialistFilters[K],
  ) {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextFilters: SpecialistFilters = {
      search: filters.search.trim(),
      department: filters.department.trim(),
      city: filters.city.trim(),
      minFee: filters.minFee.trim(),
      maxFee: filters.maxFee.trim(),
      sort: filters.sort,
    };
    const nextQuery: AppliedQuery = { ...nextFilters, page: 1 };

    setFilters(nextFilters);

    if (toQueryKey(nextQuery) === queryKey) {
      setLoading(true);
      setReloadToken((token) => token + 1);
      return;
    }

    setLoading(true);
    router.replace(buildPageUrl(nextQuery), { scroll: false });
  }

  function handleReset() {
    const resetFilters: SpecialistFilters = { ...DEFAULT_SPECIALIST_FILTERS };
    const nextQuery: AppliedQuery = { ...resetFilters, page: 1 };

    setFilters(resetFilters);

    if (toQueryKey(nextQuery) === queryKey) {
      setLoading(true);
      setReloadToken((token) => token + 1);
      return;
    }

    setLoading(true);
    router.replace("/find-specialists", { scroll: false });
  }

  function handlePageChange(page: number) {
    if (loading) return;

    const nextQuery: AppliedQuery = { ...query, page };
    if (toQueryKey(nextQuery) === queryKey) return;

    setLoading(true);
    router.replace(buildPageUrl(nextQuery), { scroll: false });
  }

  const inputClass =
    "h-12 w-full rounded-lg border border-[#DCE5ED] bg-white px-3.5 text-sm text-[#173B5B] outline-none transition placeholder:text-[#9AABBA] hover:border-[#B8C9D7] focus:border-[#52718C] focus:ring-2 focus:ring-[#52718C]/10";

  const labelClass =
    "mb-2 block text-sm font-semibold text-[#173B5B]";

  const paginationButtonClass =
    "inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-[#DCE5ED] px-4 text-sm font-semibold text-[#52718C] transition hover:border-[#52718C] hover:bg-[#F8FAFC] hover:text-[#173B5B] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-[#DCE5ED] disabled:hover:bg-transparent disabled:hover:text-[#52718C]";

  return (
    <section className="w-full bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="mb-7">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#EAF3F8] px-3.5 py-1.5 text-xs font-semibold text-[#52718C]">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Specialist Directory
          </span>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#173B5B] sm:text-4xl">
            Find Medical Specialists
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#52718C] sm:text-base">
            Find the right medical specialist based on your
            healthcare needs, location, and consultation fee.
          </p>
        </div>

        {/* Search & Filters */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#DCE5ED] bg-white p-5 shadow-[0_8px_30px_-18px_rgba(23,59,91,0.18)] sm:p-6"
        >
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-12">
            {/* Search Specialist */}
            <div className="lg:col-span-4">
              <label htmlFor="specialist-search" className={labelClass}>
                Search Specialist / Clinic
              </label>

              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8295A7]" />

                <input
                  id="specialist-search"
                  type="text"
                  value={filters.search}
                  onChange={(e) =>
                    handleChange("search", e.target.value)
                  }
                  placeholder="Name, specialty, clinic..."
                  className={`${inputClass} pl-10`}
                />
              </div>
            </div>

            {/* Department */}
            <div className="lg:col-span-2">
              <label htmlFor="department" className={labelClass}>
                Department
              </label>

              <select
                id="department"
                value={filters.department}
                onChange={(e) =>
                  handleChange("department", e.target.value)
                }
                className={inputClass}
              >
                <option value="">All Departments</option>

                {departments.map((department) => (
                  <option key={department} value={department}>
                    {department}
                  </option>
                ))}
              </select>
            </div>

            {/* Location */}
            <div className="lg:col-span-2">
              <label htmlFor="city" className={labelClass}>
                Location / City
              </label>

              <input
                id="city"
                type="text"
                value={filters.city}
                onChange={(e) =>
                  handleChange("city", e.target.value)
                }
                placeholder="e.g. Dhaka"
                className={inputClass}
              />
            </div>

            {/* Minimum Fee */}
            <div className="lg:col-span-1">
              <label htmlFor="min-fee" className={labelClass}>
                Min Fee
              </label>

              <input
                id="min-fee"
                type="number"
                min="0"
                value={filters.minFee}
                onChange={(e) =>
                  handleChange("minFee", e.target.value)
                }
                placeholder="500"
                className={inputClass}
              />
            </div>

            {/* Maximum Fee */}
            <div className="lg:col-span-1">
              <label htmlFor="max-fee" className={labelClass}>
                Max Fee
              </label>

              <input
                id="max-fee"
                type="number"
                min="0"
                value={filters.maxFee}
                onChange={(e) =>
                  handleChange("maxFee", e.target.value)
                }
                placeholder="5000"
                className={inputClass}
              />
            </div>

            {/* Sort */}
            <div className="lg:col-span-2">
              <label htmlFor="sort" className={labelClass}>
                Sort By
              </label>

              <select
                id="sort"
                value={filters.sort}
                onChange={(e) =>
                  handleChange("sort", e.target.value as SpecialistSort)
                }
                className={inputClass}
              >
                {SPECIALIST_SORTS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-5 flex flex-col-reverse gap-3 border-t border-[#EAF0F5] pt-5 sm:flex-row sm:items-center sm:justify-end">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[#DCE5ED] px-5 text-sm font-semibold text-[#52718C] transition hover:border-[#52718C] hover:bg-[#F8FAFC] hover:text-[#173B5B]"
            >
              <RotateCcw className="h-4 w-4" />
              Reset Filters
            </button>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#08B9D1] px-6 text-sm font-semibold text-white transition hover:bg-[#079DB3] focus:outline-none focus:ring-2 focus:ring-[#08B9D1]/30 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Search className="h-4 w-4" />
              )}
              Search Specialists
            </button>
          </div>
        </form>

        {/* Results */}
        <div className="mt-8" aria-live="polite" aria-busy={loading}>
          {loading ? (
            <div className="flex items-center justify-center gap-3 rounded-2xl border border-[#DCE5ED] bg-[#F8FAFC] px-5 py-10 text-sm text-[#52718C]">
              <Loader2 className="h-5 w-5 animate-spin text-[#08B9D1]" />
              Loading specialists...
            </div>
          ) : error ? (
            <div
              role="alert"
              className="rounded-2xl border border-[#F1D6D6] bg-[#FFF8F8] px-5 py-8 text-center"
            >
              <AlertCircle className="mx-auto h-7 w-7 text-[#C65A5A]" />
              <h2 className="mt-3 text-base font-semibold text-[#173B5B]">
                Unable to load specialists
              </h2>
              <p className="mx-auto mt-1 max-w-xl text-sm leading-6 text-[#52718C]">
                {error}
              </p>
              <button
                type="button"
                onClick={() => setReloadToken((token) => token + 1)}
                className="mt-4 inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[#DCE5ED] bg-white px-4 text-sm font-semibold text-[#52718C] transition hover:border-[#52718C] hover:text-[#173B5B]"
              >
                <RotateCcw className="h-4 w-4" />
                Try Again
              </button>
            </div>
          ) : results && results.data.length === 0 ? (
            <div className="rounded-2xl border border-[#DCE5ED] bg-[#F8FAFC] px-5 py-10 text-center">
              <Search className="mx-auto h-8 w-8 text-[#8295A7]" />
              <h2 className="mt-3 text-lg font-semibold text-[#173B5B]">
                No specialists found
              </h2>
              <p className="mt-1 text-sm text-[#52718C]">
                Try adjusting your search or filters to find more specialists.
              </p>
            </div>
          ) : results ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-bold tracking-tight text-[#173B5B]">
                  Available Specialists
                </h2>
                <span className="rounded-full bg-[#EAF3F8] px-3 py-1 text-xs font-semibold text-[#52718C]">
                  {results.meta.total}{" "}
                  {results.meta.total === 1 ? "specialist" : "specialists"} found
                </span>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {results.data.map((specialist) => (
                  <article
                    key={specialist._id}
                    className="flex h-full flex-col rounded-2xl border border-[#DCE5ED] bg-white p-5 shadow-[0_8px_30px_-18px_rgba(23,59,91,0.18)] transition-all duration-300 hover:-translate-y-1 hover:border-[#52718C]/40 hover:shadow-lg"
                  >
                    <div className="flex items-start gap-3">
                      <SpecialistAvatar
                        name={specialist.name}
                        imagePath={specialist.profileImagePath}
                      />

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="truncate text-base font-semibold text-[#173B5B]">
                            {specialist.name?.trim() || "Specialist"}
                          </h3>

                          {specialist.isVerifiedBadge && (
                            <BadgeCheck
                              className="h-4 w-4 shrink-0 text-[#08B9D1]"
                              aria-label="Verified specialist"
                            />
                          )}
                        </div>

                        <p className="mt-0.5 text-sm font-medium text-[#52718C]">
                          {specialist.specialtyTitle}
                        </p>

                        <span className="mt-2 inline-flex rounded-full bg-[#EAF3F8] px-2.5 py-1 text-xs font-semibold text-[#52718C]">
                          {specialist.department}
                        </span>
                      </div>
                    </div>

                    <p className="mt-4 line-clamp-2 text-sm leading-6 text-[#52718C]">
                      {specialist.professionalDescription}
                    </p>

                    <div className="mt-4 space-y-2 text-sm text-[#52718C]">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 shrink-0 text-[#8295A7]" />
                        <span>{specialist.city}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Briefcase className="h-4 w-4 shrink-0 text-[#8295A7]" />
                        <span>
                          {specialist.yearsOfExperience}{" "}
                          {specialist.yearsOfExperience === 1
                            ? "year"
                            : "years"}{" "}
                          experience
                        </span>
                      </div>

                      {specialist.clinicAffiliation && (
                        <div className="flex items-center gap-2">
                          <Building2 className="h-4 w-4 shrink-0 text-[#8295A7]" />
                          <span className="truncate">
                            {specialist.clinicAffiliation}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="mt-auto pt-5">
                      <div className="flex items-end justify-between gap-3 border-t border-[#EAF0F5] pt-4">
                        <div>
                          <p className="text-xs font-medium uppercase tracking-wide text-[#8295A7]">
                            Consultation Fee
                          </p>
                          <p className="mt-1 text-base font-bold text-[#173B5B]">
                            {formatFee(specialist.consultationFeeBDT)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {results.meta.totalPages > 1 && (
                <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-[#EAF0F5] pt-6 sm:flex-row">
                  <p className="text-sm text-[#52718C]">
                    Showing{" "}
                    <span className="font-semibold text-[#173B5B]">
                      {(results.meta.page - 1) * results.meta.limit + 1}-
                      {Math.min(
                        results.meta.page * results.meta.limit,
                        results.meta.total,
                      )}
                    </span>{" "}
                    of{" "}
                    <span className="font-semibold text-[#173B5B]">
                      {results.meta.total}
                    </span>{" "}
                    specialists
                  </p>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handlePageChange(results.meta.page - 1)}
                      disabled={!results.meta.hasPrevPage || loading}
                      className={paginationButtonClass}
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Previous
                    </button>

                    <span className="px-2 text-sm font-medium text-[#173B5B]">
                      Page {results.meta.page} of {results.meta.totalPages}
                    </span>

                    <button
                      type="button"
                      onClick={() => handlePageChange(results.meta.page + 1)}
                      disabled={!results.meta.hasNextPage || loading}
                      className={paginationButtonClass}
                    >
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : null}
        </div>
      </div>
    </section>
  );
}
