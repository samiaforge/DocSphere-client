import { Bot, ShieldAlert } from "lucide-react"
import { PagePlaceholder } from "@/components/PagePlaceholder"

export const metadata = {
  title: "AI Health Assistant | DocSphere",
  description:
    "Interactive AI-guided health triage and medical department recommendations on DocSphere.",
}

export default function AiHealthAssistantPage() {
  return (
    <PagePlaceholder
      badge="AI Triage Preview"
      title="AI Health Assistant"
      description="This page will host DocSphere's interactive AI Health Assistant to help patients describe symptoms, receive initial triage guidance, and discover the right medical department."
      icon={Bot}
      highlights={[
        {
          title: "Symptom Guidance",
          detail: "Describe symptoms naturally in a guided chat interface backed by a secure AI API.",
        },
        {
          title: "Department Matching",
          detail: "Receive clear recommendations on which medical specialty best fits your concern.",
        },
        {
          title: "Specialist Discovery",
          detail: "Connect directly from recommended departments to verified specialists on DocSphere.",
        },
      ]}
    >
      <div className="flex items-start gap-3 rounded-2xl border border-amber-300/25 bg-amber-400/10 p-4 text-sm text-amber-100">
        <ShieldAlert className="mt-0.5 size-5 shrink-0 text-amber-300" aria-hidden="true" />
        <p className="leading-relaxed">
          <strong className="font-semibold text-white">Medical Safety Notice:</strong> AI health
          guidance is informational only and does not replace professional medical diagnosis,
          emergency care, or clinical advice from a qualified physician.
        </p>
      </div>
    </PagePlaceholder>
  )
}
