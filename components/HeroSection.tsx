"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowRight,
  Bot,
  MapPin,
  Search,
  ShieldCheck,
  Stethoscope,
  Video,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { SPECIALIST_DEPARTMENTS } from "@/lib/specialists"

function matchDepartment(value: string) {
  const normalized = value.trim().toLowerCase()
  return SPECIALIST_DEPARTMENTS.find(
    (department) => department.toLowerCase() === normalized
  )
}

const SPECIALTY_SUGGESTIONS = [
  "Cardiology",
  "Neurology",
  "Pediatrics",
  "Dermatology",
  "Orthopedics",
  "General Medicine",
]

export function HeroSection() {
  const router = useRouter()
  const [specialty, setSpecialty] = React.useState("")
  const [city, setCity] = React.useState("")

  function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const params = new URLSearchParams()
    const trimmedSpecialty = specialty.trim()
    const trimmedCity = city.trim()

    if (trimmedSpecialty) {
      // Department names use the department filter; anything else is a free-text search.
      const department = matchDepartment(trimmedSpecialty)
      if (department) {
        params.set("department", department)
      } else {
        params.set("search", trimmedSpecialty)
      }
    }
    if (trimmedCity) {
      params.set("city", trimmedCity)
    }

    const queryString = params.toString()
    router.push(
      queryString ? `/find-specialists?${queryString}` : "/find-specialists"
    )
  }

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate flex min-h-[100svh] w-full items-center overflow-hidden bg-[#030917]"
    >
      {/* Background Banner Image */}
      <Image
        src="/hero.jpeg"
        alt="Futuristic molecular DNA helix medical background"
        fill
        priority
        sizes="100vw"
        className="object-cover object-right md:object-center"
      />

      {/* Subtle Futuristic Cyan Ambient Glow */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_22%_40%,rgba(34,211,238,0.16),transparent_56%)]"
      />

      {/* Subtle Micro-Grid Texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 [background-image:linear-gradient(to_right,rgba(56,189,248,0.12)_1px,transparent_1px),linear-gradient(to_bottom,rgba(56,189,248,0.12)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_left,black_25%,transparent_75%)] [background-size:56px_56px] opacity-20"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pt-28 pb-16 sm:px-6 sm:pt-36 sm:pb-24 lg:px-8">
        <div className="max-w-2xl">
          {/* Pill Eyebrow */}
          <div className="animate-hero-float mb-6 inline-flex items-center gap-2.5 rounded-full border border-cyan-300/25 bg-[#081933]/75 px-3.5 py-1.5 text-xs font-medium tracking-wide text-cyan-200 backdrop-blur-md sm:text-sm">
            <span className="relative flex size-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-cyan-400" />
            </span>
            <span>DocSphere Intelligent Telemedicine Platform</span>
          </div>

          {/* Main Headline */}
          <h1
            id="hero-heading"
            className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl lg:leading-[1.08]"
          >
            Healthcare <span className="text-[#143856]">Beyond Boundaries</span>
          </h1>

          {/* Hero Description */}
          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-200/90 sm:text-lg">
            Connect with trusted medical specialists, discover the right
            healthcare services, and manage your healthcare journey — all in one
            place.
          </p>

          {/* Doctor Search Interface */}
          <form
            onSubmit={handleSearch}
            role="search"
            aria-label="Search medical specialists"
            className="mt-8 rounded-2xl border bg-white/78 p-2 shadow-[0_24px_60px_-15px_rgba(2,10,24,0.9),0_0_40px_-14px_rgba(34,211,238,0.28)] backdrop-blur-xl transition-colors focus-within:border-[#3b7cb1] sm:p-2.5"
          >
            <div className="grid grid-cols-1 gap-2 md:grid-cols-[1fr_1fr_auto] md:items-center">
              {/* Specialty Input */}
              <div className="relative flex items-center rounded-xl border border-white/10 bg-white/[0.04] px-3.5 transition-colors focus-within:border-[#539dd9] focus-within:bg-white/[0.07]">
                <Stethoscope
                  className="mr-2.5 size-4 shrink-0 text-cyan-300"
                  aria-hidden="true"
                />
                <label
                  htmlFor="hero-specialty"
                  className="sr-only border-2 border-[#3b7cb1]"
                >
                  Specialty
                </label>
                <input
                  id="hero-specialty"
                  name="specialty"
                  type="text"
                  list="hero-specialty-options"
                  value={specialty}
                  onChange={(event) => setSpecialty(event.target.value)}
                  placeholder="Specialty (e.g., Cardiology)"
                  autoComplete="off"
                  className="h-12 w-full bg-transparent text-sm text-black placeholder:text-slate-400 focus:outline-none"
                />
                <datalist id="hero-specialty-options">
                  {SPECIALTY_SUGGESTIONS.map((item) => (
                    <option key={item} value={item} />
                  ))}
                </datalist>
              </div>

              {/* City Input */}
              <div className="relative flex items-center rounded-xl border border-white/10 bg-white/[0.04] px-3.5 transition-colors focus-within:border-[#539dd9] focus-within:bg-white/[0.07]">
                <MapPin
                  className="mr-2.5 size-4 shrink-0 text-cyan-300"
                  aria-hidden="true"
                />
                <label htmlFor="hero-city" className="sr-only">
                  City
                </label>
                <input
                  id="hero-city"
                  name="city"
                  type="text"
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                  placeholder="City (e.g., Dhaka)"
                  autoComplete="address-level2"
                  className="h-12 w-full bg-transparent text-sm text-[#173B5B] placeholder:text-slate-400 focus:outline-none"
                />
              </div>

              {/* Search Submit Button */}
              <Button
                type="submit"
                className="h-12 w-full rounded-xl bg-gradient-to-r from-[#2d5980]  to-sky-600 px-6 text-sm font-semibold text-slate-950 shadow-[0_8px_24px_-6px_rgba(34,211,238,0.65)] transition-all hover:from-cyan-300 hover:to-sky-400 md:w-auto"
              >
                <Search className="size-4 text-white" aria-hidden="true" />
                <span className="text-white">Search</span>
              </Button>
            </div>
          </form>

          {/* Secondary Actions & Core Capabilities */}
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
            <Link
              href="/ai-health-assistant"
              className="group inline-flex items-center gap-2 font-medium text-cyan-200 transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-cyan-400/70 focus-visible:outline-none"
            >
              <Bot className="size-4 text-cyan-300" aria-hidden="true" />
              <span>Consult AI Health Assistant</span>
              <ArrowRight
                className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>

            <a
              href="#how-it-works"
              className="inline-flex items-center gap-1.5 font-medium text-white transition-colors hover:text-cyan-200 focus-visible:ring-2 focus-visible:ring-cyan-400/70 focus-visible:outline-none"
            >
              <span>Explore how it works</span>
            </a>
          </div>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-md">
              <ShieldCheck
                className="size-3.5 text-cyan-300"
                aria-hidden="true"
              />
              Verified Medical Specialists
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-md">
              <Video className="size-3.5 text-cyan-300" aria-hidden="true" />
              In-Person &amp; Telehealth Slots
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
