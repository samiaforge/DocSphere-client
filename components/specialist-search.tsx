
"use client";

import { useState, type FormEvent } from "react";
import {
  Search,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";

interface SpecialistSearchProps {
  departments: string[];
}

const initialFilters = {
  search: "",
  department: "",
  city: "",
  minFee: "",
  maxFee: "",
  sort: "fee-asc",
};

export default function SpecialistSearch({
  departments,
}: SpecialistSearchProps) {
  const [filters, setFilters] = useState(initialFilters);

  function handleChange(
    field: keyof typeof initialFilters,
    value: string
  ) {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    // Search API/filtering will be implemented later.
    console.log("Search filters:", filters);
  }

  function handleReset() {
    setFilters({ ...initialFilters });
  }

  const inputClass =
    "h-12 w-full rounded-lg border border-[#DCE5ED] bg-white px-3.5 text-sm text-[#173B5B] outline-none transition placeholder:text-[#9AABBA] hover:border-[#B8C9D7] focus:border-[#52718C] focus:ring-2 focus:ring-[#52718C]/10";

  const labelClass =
    "mb-2 block text-sm font-semibold text-[#173B5B]";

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
                  handleChange("sort", e.target.value)
                }
                className={inputClass}
              >
                <option value="fee-asc">Fee: Low to High</option>
                <option value="fee-desc">Fee: High to Low</option>
                <option value="name-asc">Name: A to Z</option>
                <option value="name-desc">Name: Z to A</option>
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
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#08B9D1] px-6 text-sm font-semibold text-white transition hover:bg-[#079DB3] focus:outline-none focus:ring-2 focus:ring-[#08B9D1]/30 focus:ring-offset-2"
            >
              <Search className="h-4 w-4" />
              Search Specialists
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
