import Link from "next/link"
import {
  ArrowRight,
  Clock,
  ShieldAlert,
  ShieldCheck,
  Siren,
  Sparkles,
  Stethoscope,
} from "lucide-react"

import { AiHealthChat } from "@/components/ai-health-assistant/ai-health-chat"

export const metadata = {
  title: "AI Health Assistant | DocSphere",
  description:
    "Chat with the DocSphere AI Health Assistant for symptom guidance, medical department recommendations, and specialist discovery.",
}

const CAPABILITIES = [
  { icon: ShieldCheck, label: "Private by design" },
  { icon: Clock, label: "Available 24/7" },
  { icon: Stethoscope, label: "Department matching" },
]

const STEPS = [
  {
    title: "Describe your symptoms",
    description:
      "Share what you are feeling in your own words, just like chatting with a person.",
  },
  {
    title: "Review the guidance",
    description:
      "Get an initial idea of possible next steps and which department fits your concern.",
  },
  {
    title: "Find the right specialist",
    description:
      "Move from the recommendation to verified specialists on DocSphere.",
  },
]

export default function AiHealthAssistantPage() {
  return (
    <main className="min-h-screen bg-white">
      {/* Page header */}
      <section className="relative overflow-hidden border-b border-[#DCE5ED] bg-[#F2F6FA]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -right-28 size-80 rounded-full bg-[#08B9D1]/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-20 size-72 rounded-full bg-[#173B5B]/5 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#BFE8EE] bg-white px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.18em] text-[#0E7C8C] uppercase">
            <span className="relative flex size-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#08B9D1] opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-[#08B9D1]" />
            </span>
            AI Triage Assistant
          </span>

          <h1 className="mt-5 text-4xl font-bold tracking-tight text-[#173B5B] sm:text-5xl">
            AI Health Assistant
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-7 text-[#52718C]">
            Describe your symptoms in a natural conversation and get instant
            guidance on possible next steps and which department fits your
            concern.
          </p>

          <ul className="mt-6 flex flex-wrap items-center gap-2.5">
            {CAPABILITIES.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="inline-flex items-center gap-2 rounded-full border border-[#DCE5ED] bg-white px-3.5 py-1.5 text-xs font-medium text-[#354F66]"
              >
                <Icon className="size-3.5 text-[#08B9D1]" aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Chat + supporting information */}
      <section
        aria-label="AI health assistant chat"
        className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-10 lg:py-14"
      >
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_360px]">
          <AiHealthChat />

          <aside className="space-y-5">
            {/* Safety notice */}
            <div className="rounded-3xl border border-amber-200 bg-amber-50 p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-white text-amber-600 shadow-sm">
                  <ShieldAlert className="size-5" aria-hidden="true" />
                </span>
                <h2 className="text-sm font-bold text-amber-950">
                  Medical safety notice
                </h2>
              </div>
              <p className="mt-3 text-sm leading-6 text-amber-900/90">
                AI health guidance is informational only. It does not replace
                professional medical diagnosis, emergency care, or clinical
                advice from a qualified physician.
              </p>
            </div>

            {/* How it works */}
            <div className="rounded-3xl border border-[#DCE5ED] bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2.5">
                <Sparkles
                  className="size-4 text-[#08B9D1]"
                  aria-hidden="true"
                />
                <h2 className="text-sm font-bold text-[#173B5B]">
                  How it works
                </h2>
              </div>

              <ol className="mt-4 space-y-4">
                {STEPS.map((step, index) => (
                  <li key={step.title} className="flex gap-3">
                    <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-[#E4F8FB] text-[11px] font-bold text-[#0E7C8C]">
                      {index + 1}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#173B5B]">
                        {step.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-5 text-[#52718C]">
                        {step.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>

              <Link
                href="/find-specialists"
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0E7C8C] transition hover:text-[#173B5B]"
              >
                Browse specialists
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>

            {/* Emergency */}
            <div className="rounded-3xl border border-red-200 bg-red-50 p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-white text-red-600 shadow-sm">
                  <Siren className="size-5" aria-hidden="true" />
                </span>
                <h2 className="text-sm font-bold text-red-900">
                  In an emergency
                </h2>
              </div>
              <p className="mt-3 text-sm leading-6 text-red-900/90">
                If you are experiencing chest pain, difficulty breathing, severe
                bleeding, or any other urgent symptom, contact your local
                emergency services immediately.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </main>
  )
}
