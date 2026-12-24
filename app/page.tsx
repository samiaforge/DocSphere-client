import { DepartmentCards } from "@/components/department-cards"
import { HeroSection } from "@/components/HeroSection"
import { HowItWorksSection } from "@/components/HowItWorksSection"
import DoctorCard from "@/components/doctor-card"
import { TrustMetricsSection } from "@/components/trust-metrics-section"
import { FeaturedReviewsSection } from "@/components/reviews/review-section"
import { getDepartments, type Department } from "@/lib/departments"
import {
  FEATURED_REVIEW_LIMIT,
  getFeaturedReviews,
  type FeaturedReview,
} from "@/lib/reviews"
import { getSpecialists, type Specialist } from "@/lib/specialists"

const HOME_SPECIALIST_LIMIT = 6

export default async function HomePage() {
  const [specialistsResult, departmentsResult, reviewsResult] =
    await Promise.allSettled([
      getSpecialists({
        page: 1,
        limit: HOME_SPECIALIST_LIMIT,
        verified: true,
      }),
      getDepartments(),
      getFeaturedReviews(FEATURED_REVIEW_LIMIT),
    ])

  let specialists: Specialist[] = []
  if (specialistsResult.status === "fulfilled") {
    specialists = specialistsResult.value.data
  } else {
    console.error("Failed to load specialists:", specialistsResult.reason)
  }

  let departments: Department[] = []
  if (departmentsResult.status === "fulfilled") {
    departments = departmentsResult.value
  } else {
    console.error("Failed to load departments:", departmentsResult.reason)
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
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-bold tracking-tight text-[#173B5B] sm:text-4xl">
                Meet Our Specialists
              </h2>
              <p className="mt-3 text-base text-[#52718C]">
                Connect with qualified healthcare professionals.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 sm:mt-12 md:grid-cols-2 lg:grid-cols-3">
              {specialists.map((specialist) => (
                <DoctorCard key={specialist._id} specialist={specialist} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section
        aria-labelledby="home-departments-heading"
        className="border-t border-border bg-white"
      >
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="max-w-2xl">
            <span className="mb-3 inline-block text-xs font-semibold tracking-[0.18em] text-[#285b85] uppercase sm:text-sm">
              Healthcare Specialties
            </span>

            <h2
              id="home-departments-heading"
              className="text-3xl font-bold tracking-tight text-[#173B5B] sm:text-4xl"
            >
              Clinics &amp; Departments
            </h2>

            <p className="mt-3 text-sm leading-7 text-[#52718C] sm:mt-4 sm:text-base">
              Explore medical specialties and discover the healthcare services
              and specialist information available through DocSphere.
            </p>
          </div>

          <div className="mt-10 sm:mt-12">
            <DepartmentCards departments={departments} variant="detailed" />
          </div>
        </div>
      </section>

      <HowItWorksSection />

      <TrustMetricsSection />

      <FeaturedReviewsSection reviews={featuredReviews} />
    </main>
  )
}
