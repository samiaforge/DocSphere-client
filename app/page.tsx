import { HeroSection } from "@/components/HeroSection"
import { HowItWorksSection } from "@/components/HowItWorksSection"
import DoctorCard from "@/components/doctor-card"
import { FeaturedReviewsSection } from "@/components/reviews/review-section"
import {
  FEATURED_REVIEW_LIMIT,
  getFeaturedReviews,
  type FeaturedReview,
} from "@/lib/reviews"
import { getSpecialists, type Specialist } from "@/lib/specialists"
import ClinicsDepartmentsPage from "./clinics-departments/page"

const HOME_SPECIALIST_LIMIT = 6

export default async function HomePage() {
  const [specialistsResult, reviewsResult] = await Promise.allSettled([
    getSpecialists({
      page: 1,
      limit: HOME_SPECIALIST_LIMIT,
      verified: true,
    }),
    getFeaturedReviews(FEATURED_REVIEW_LIMIT),
  ])

  let specialists: Specialist[] = []
  if (specialistsResult.status === "fulfilled") {
    specialists = specialistsResult.value.data
  } else {
    console.error("Failed to load specialists:", specialistsResult.reason)
  }

  let featuredReviews: FeaturedReview[] = []
  if (reviewsResult.status === "fulfilled") {
    featuredReviews = reviewsResult.value
  } else {
    console.error("Failed to load featured reviews:", reviewsResult.reason)
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <HeroSection />

      {specialists.length > 0 && (
        <section aria-label="Featured specialists" className="bg-white">
          <div className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 sm:pt-20 lg:px-8">
            <h2 className="text-3xl font-bold tracking-tight text-[#173B5B] sm:text-4xl">
              Meet Our Specialists
            </h2>
            <p className="mt-3 text-base text-[#52718C]">
              Connect with qualified healthcare professionals.
            </p>
          </div>

          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {specialists.map((specialist) => (
                <DoctorCard key={specialist._id} specialist={specialist} />
              ))}
            </div>
          </div>
        </section>
      )}

      <ClinicsDepartmentsPage />

      <HowItWorksSection />

      <FeaturedReviewsSection reviews={featuredReviews} />
    </main>
  )
}
