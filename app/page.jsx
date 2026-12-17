import { HeroSection } from "@/components/HeroSection"
import { HowItWorksSection } from "@/components/HowItWorksSection"

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#030917] text-white">
      <HeroSection />
      <HowItWorksSection />
    </main>
  )
}
