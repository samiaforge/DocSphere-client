import {
  CalendarCheck,
  CreditCard,
  SearchCheck,
  Stethoscope,
} from "lucide-react"

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Find Doctor",
    description:
      "Filter verified specialists by department, city, and consultation fee to match your care needs.",
    icon: SearchCheck,
  },
  {
    step: "02",
    title: "Pick Slot",
    description:
      "Inspect real-time availability and select an in-person clinic visit or online consultation slot.",
    icon: CalendarCheck,
  },
  {
    step: "03",
    title: "Instant Payment",
    description:
      "Confirm your reserved appointment securely with verified payment records and digital receipts.",
    icon: CreditCard,
  },
  {
    step: "04",
    title: "Get Consultation",
    description:
      "Meet your specialist, track visit status, and access digital prescriptions and consultation notes.",
    icon: Stethoscope,
  },
]

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="relative scroll-mt-24 border-t border-border bg-white py-16 sm:py-20 lg:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(14,165,233,0.08),transparent_60%)]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.18em] text-[#285b85] uppercase">
            How It Works
          </p>
          <h2
            id="how-it-works-heading"
            className="mt-2.5 text-3xl font-bold tracking-tight text-[#173B5B] sm:text-4xl"
          >
            Seamless care from discovery to consultation.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            Four clear steps connect you with verified specialists while keeping
            schedules, payments, and consultation records organized.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:mt-12 sm:grid-cols-2 lg:grid-cols-4">
          {WORKFLOW_STEPS.map((item) => {
            const Icon = item.icon
            return (
              <article
                key={item.step}
                className="group relative flex h-full flex-col rounded-2xl border border-border bg-card/85 p-6 shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-sky-400/50 hover:bg-card"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex size-11 items-center justify-center rounded-xl border border-sky-200 bg-sky-50 text-[#285b85] transition-colors group-hover:bg-sky-100">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-xs font-semibold text-[#285b85]/80 dark:text-cyan-300/70">
                    STEP {item.step}
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-semibold text-card-foreground">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
