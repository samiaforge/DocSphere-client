import Image from "next/image"

const METRICS = [
  { value: "10,000+", label: "Consultations" },
  { value: "98.4%", label: "Patient Satisfaction" },
  { value: "50+", label: "Verified Specialists" },
]

const COLLAGE_FRAMES = [
  {
    src: "/metric5.jpeg",
    alt: "Warm moment of patient-focused care at DocSphere",
    position: "left-[0%] top-[4%] h-[33%] w-[28%] z-10",
  },
  {
    src: "/metric2.jpeg",
    alt: "Verified DocSphere healthcare specialist in consultation",
    position: "left-[26%] top-[8%] h-[57%] w-[46%] z-20",
  },
  {
    src: "/metric.jpeg",
    alt: "Compassionate care shared between patient and specialist",
    position: "left-[6%] top-[30%] h-[20%] w-[38%] z-30",
  },
  {
    src: "/metric3.jpeg",
    alt: "Trusted medical professional supporting patient health",
    position: "left-[62%] top-[0%] h-[48%] w-[32%] z-30",
  },
  {
    src: "/metric4.jpeg",
    alt: "Patient care team working together",
    position: "left-[14%] top-[50%] h-[30%] w-[26%] z-40",
  },
  {
    src: "/metric1.jpeg",
    alt: "Reassuring healthcare support for every patient",
    position: "left-[65%] top-[45%] h-[30%] w-[28%] z-40",
  },
]

export function TrustMetricsSection() {
  return (
    <section
      aria-labelledby="trust-metrics-heading"
      className="relative scroll-mt-24 overflow-hidden border-t border-border bg-[linear-gradient(180deg,#ffffff_0%,#f1f8fc_55%,#eef6fb_100%)] py-16 sm:py-20 lg:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-[8%] size-72 rounded-full bg-sky-200/35 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 bottom-0 size-72 rounded-full bg-amber-200/35 blur-3xl"
      />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-10 lg:px-8 xl:gap-16">
        {/* Left: copy + compact metric cards */}
        <div className="max-w-xl">
          <p className="flex items-center gap-2.5 text-xs font-semibold tracking-[0.18em] text-[#285b85] uppercase">
            <span
              aria-hidden="true"
              className="size-2 rounded-full bg-amber-400 shadow-[0_0_0_4px_rgba(251,191,36,0.18)]"
            />
            Trusted Healthcare
          </p>

          <h2
            id="trust-metrics-heading"
            className="mt-3 text-3xl font-bold tracking-tight text-[#173B5B] sm:text-4xl"
          >
            Care That Inspires Confidence.
          </h2>

          <p className="mt-4 text-sm leading-7 text-[#52718C] sm:text-base">
            Every specialist on DocSphere is carefully verified, and every
            consultation is shaped around clear guidance, respect, and
            patient-focused healthcare you can depend on.
          </p>

          <div className="mt-8 grid grid-cols-3 gap-2.5 sm:mt-9 sm:gap-3">
            {METRICS.map((metric) => (
              <div
                key={metric.label}
                className="relative overflow-hidden rounded-2xl border border-cyan-300/15 bg-[radial-gradient(ellipse_at_top_right,rgba(34,211,238,0.16),transparent_55%),linear-gradient(135deg,#030917_0%,#0b2c49_52%,#102f49_100%)] px-3 py-4 shadow-[0_14px_28px_-16px_rgba(3,9,23,0.7)] transition-transform duration-300 hover:-translate-y-0.5 sm:px-4 sm:py-5"
              >
                <span
                  aria-hidden="true"
                  className="mb-2.5 block h-0.5 w-6 rounded-full bg-gradient-to-r from-cyan-300 to-amber-300"
                />
                <p className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                  {metric.value}
                </p>
                <p className="mt-1 text-[11px] font-medium leading-4 text-slate-200/80 sm:text-xs">
                  {metric.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Right: overlapping asymmetric 6-image collage */}
        <div className="relative mx-auto aspect-square w-full max-w-[420px] sm:max-w-[540px] lg:mx-0 lg:ml-auto lg:max-w-[600px]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-4 left-[10%] size-56 rounded-full bg-sky-200/50 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-[2%] bottom-[2%] size-56 rounded-full bg-amber-200/45 blur-3xl"
          />

          {COLLAGE_FRAMES.map((frame) => (
            <div
              key={frame.src}
              className={`group absolute overflow-hidden rounded-2xl border-2 border-white bg-[#eef6fb] ring-1 ring-[#dbe9f4]/80 shadow-[0_16px_36px_-14px_rgba(23,59,91,0.34)] transition-[box-shadow,z-index] duration-300 hover:z-50 hover:shadow-[0_22px_44px_-14px_rgba(23,59,91,0.44)] ${frame.position}`}
            >
              <Image
                src={frame.src}
                alt={frame.alt}
                fill
                sizes="(max-width: 640px) 45vw, (max-width: 1024px) 32vw, 24vw"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
