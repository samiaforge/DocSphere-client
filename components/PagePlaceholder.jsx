import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { cn } from "@/lib/utils"

export function PagePlaceholder({
  badge,
  title,
  description,
  icon: Icon,
  highlights = [],
  children,
  className,
}) {
  return (
    <main
      className={cn(
        "relative isolate min-h-screen overflow-hidden bg-[#030917] px-4 pb-20 pt-32 text-white sm:px-6 sm:pt-36 lg:px-8",
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(34,211,238,0.14),transparent_52%),radial-gradient(ellipse_at_bottom_right,rgba(14,165,233,0.12),transparent_55%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20 [background-image:linear-gradient(to_right,rgba(56,189,248,0.12)_1px,transparent_1px),linear-gradient(to_bottom,rgba(56,189,248,0.12)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_at_top,black_20%,transparent_75%)]"
      />

      <div className="relative mx-auto max-w-5xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-cyan-300/30 hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          <span>Back to Home</span>
        </Link>

        <section className="mt-6 rounded-3xl border border-cyan-300/20 bg-[#07152c]/72 p-6 shadow-[0_24px_60px_-15px_rgba(2,10,24,0.85)] backdrop-blur-xl sm:p-10">
          <div className="flex flex-wrap items-center gap-3">
            {Icon ? (
              <span className="inline-flex size-11 items-center justify-center rounded-2xl border border-cyan-300/25 bg-cyan-400/12 text-cyan-300">
                <Icon className="size-5" aria-hidden="true" />
              </span>
            ) : null}
            <span className="inline-flex items-center rounded-full border border-cyan-300/25 bg-cyan-400/10 px-3 py-1 text-xs font-semibold tracking-wider text-cyan-200 uppercase">
              {badge}
            </span>
          </div>

          <h1 className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {title}
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-300">
            {description}
          </p>

          {children ? <div className="mt-8">{children}</div> : null}

          {highlights.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {highlights.map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
                >
                  <h2 className="text-sm font-semibold text-cyan-200">{item.title}</h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-300/90">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          ) : null}
        </section>
      </div>
    </main>
  )
}
