import { Construction } from "lucide-react"

import type { DashboardPlaceholderProps } from "@/types/dashboard"

export function DashboardPlaceholder({
  title,
  description,
}: DashboardPlaceholderProps) {
  return (
    <section className="p-4 md:p-6">
      <div className="rounded-2xl border border-dashed border-[#DCE5ED] bg-white p-8 text-center shadow-sm sm:p-12">
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-[#EAF1F7] text-[#52718C]">
          <Construction className="size-6" />
        </span>
        <h1 className="mt-4 text-xl font-bold text-[#173B5B]">{title}</h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#52718C]">
          {description}
        </p>
      </div>
    </section>
  )
}
