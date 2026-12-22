import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Award,
  BadgeCheck,
  Building2,
  Eye,
  Globe2,
  HeartHandshake,
  HeartPulse,
  Hospital,
  LockKeyhole,
  Microscope,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Target,
  Users,
} from "lucide-react";

export const metadata: Metadata = {
  title: "About Us | DocSphere",
  description:
    "DocSphere is a modern telemedicine platform connecting patients with trusted medical specialists for online and in-person care.",
};

const advisoryTeam = [
  {
    image: "/doctor3.jpeg",
    focus: "Dermatology",
    description:
      "Reviews how specialty care and online consultations are explained before booking.",
    icon: HeartPulse,
  },
  {
    image: "/doctor4.jpeg",
    focus: "Cardiology",
    description:
      "Reviews how heart-health journeys are presented, from first search to follow-up.",
    icon: Stethoscope,
  },
  {
    image: "/doctor6.jpeg",
    focus: "Internal Medicine",
    description:
      "Guides the clarity of general consultation flows and patient-facing care information.",
    icon: Users,
  },
  {
    image: "/doctor1.jpeg",
    focus: "Pediatrics",
    description:
      "Advises on child-first language, family experience and accessible appointment details.",
    icon: Sparkles,
  },
];

const partnerCategories = [
  {
    icon: Hospital,
    title: "Hospital & clinic networks",
    description:
      "Care coordination with multi-specialty hospitals and neighborhood clinics.",
  },
  {
    icon: Microscope,
    title: "Diagnostic & imaging centers",
    description:
      "A connected path from consultation to the tests and reports that follow it.",
  },
  {
    icon: Building2,
    title: "Telehealth service providers",
    description:
      "Shared infrastructure for secure online visits, wherever the patient is.",
  },
  {
    icon: HeartHandshake,
    title: "Community health organizations",
    description:
      "Local outreach that keeps healthcare within reach beyond the big cities.",
  },
];

const clinicalStandards = [
  {
    number: "01",
    icon: ShieldCheck,
    title: "Patient safety first",
    description:
      "Every flow is designed to protect the person on the other side of the screen, from booking to payment to consultation.",
  },
  {
    number: "02",
    icon: BadgeCheck,
    title: "Trust through verification",
    description:
      "Specialist profiles are verified before they appear, and payment records are kept transparent and auditable.",
  },
  {
    number: "03",
    icon: HeartPulse,
    title: "Quality care, consistently",
    description:
      "Clear information, thoughtful appointment details and reliable follow-through make good care repeatable.",
  },
  {
    number: "04",
    icon: Award,
    title: "Professional standards",
    description:
      "We hold the platform to the same expectations a patient would have of a well-run clinic: privacy, dignity and accountability.",
  },
];

const values = [
  { icon: HeartHandshake, label: "Empathy" },
  { icon: LockKeyhole, label: "Privacy" },
  { icon: Globe2, label: "Accessibility" },
  { icon: Activity, label: "Accountability" },
];

export default function AboutPage() {
  return (
    <main className="overflow-hidden bg-white text-[#173B5B]">
      {/* Hero */}
      <section className="relative isolate overflow-hidden border-b border-[#DCE5ED] bg-[#F7FAFC]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(8,185,209,0.12),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(23,59,91,0.1),transparent_60%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.55] [background-image:linear-gradient(to_right,rgba(23,59,91,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(23,59,91,0.06)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_78%)]"
        />

        <div className="relative mx-auto grid max-w-7xl gap-14 px-5 pb-16 pt-14 sm:px-8 sm:pb-20 sm:pt-20 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-16 lg:px-10 lg:pb-24 lg:pt-24">
          <div className="about-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#DCE5ED] bg-white/80 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#173B5B] backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-[#08B9D1]" />
              About DocSphere
            </span>

            <h1 className="mt-6 text-4xl font-bold leading-[1.08] tracking-tight text-[#173B5B] sm:text-5xl lg:text-[3.4rem]">
              Healthcare beyond boundaries,
              <span className="relative ml-2 inline-block">
                built around people.
                <span
                  aria-hidden="true"
                  className="absolute -bottom-2 left-0 h-1 w-full rounded-full bg-gradient-to-r from-[#08B9D1] via-[#0891B2] to-transparent"
                />
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-[#52718C] sm:text-lg">
              DocSphere brings patients and trusted medical specialists into
              one calm, connected space. Search a specialty, book a
              consultation, pay securely and keep every appointment detail in
              reach, whether care happens online or in person.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/find-specialists"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#173B5B] px-6 text-sm font-semibold text-white shadow-[0_14px_30px_-14px_rgba(23,59,91,0.7)] transition hover:bg-[#0F2E49] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08B9D1] focus-visible:ring-offset-2"
              >
                Find a Specialist
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href="/contact"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-[#DCE5ED] bg-white px-6 text-sm font-semibold text-[#173B5B] transition hover:border-[#173B5B]/30 hover:bg-[#F2F6FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08B9D1] focus-visible:ring-offset-2"
              >
                Talk to our team
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-[#52718C]">
              <span className="inline-flex items-center gap-2">
                <BadgeCheck className="h-4 w-4 text-[#08B9D1]" />
                Verified specialists
              </span>
              <span className="inline-flex items-center gap-2">
                <LockKeyhole className="h-4 w-4 text-[#08B9D1]" />
                Secure payments
              </span>
              <span className="inline-flex items-center gap-2">
                <Globe2 className="h-4 w-4 text-[#08B9D1]" />
                Online &amp; in-person care
              </span>
            </div>
          </div>

          <div className="about-fade-up relative" style={{ animationDelay: "140ms" }}>
            <div
              aria-hidden="true"
              className="absolute -right-6 -top-6 h-28 w-28 rounded-full border border-[#08B9D1]/30 sm:-right-8 sm:-top-8 sm:h-36 sm:w-36"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-8 -left-8 h-32 w-32 rounded-full bg-[#08B9D1]/10 blur-2xl"
            />

            <div className="relative aspect-[5/4] overflow-hidden rounded-[2rem] border border-white/70 bg-[#DCE5ED] p-1.5 shadow-[0_30px_80px_-40px_rgba(23,59,91,0.55)]">
              <div className="grid h-full grid-cols-2 grid-rows-2 gap-1.5">
                {[
                  {
                    src: "/img1.jpeg",
                    alt: "Illustrative photo of a doctor in scrubs holding a stethoscope",
                  },
                  {
                    src: "/img2.jpeg",
                    alt: "Illustrative photo of a doctor speaking with a patient in a hospital room",
                  },
                  {
                    src: "/img4.jpeg",
                    alt: "Illustrative photo of two smiling doctors",
                  },
                  {
                    src: "/img3.jpeg",
                    alt: "Illustrative photo of a doctor consulting a patient at a desk",
                  },
                ].map((portrait, index) => (
                    <div
                      key={portrait.src}
                      className="relative overflow-hidden rounded-[1.45rem] bg-[#EAF1F7]"
                    >
                      <Image
                        src={portrait.src}
                        alt={portrait.alt}
                        fill
                        priority={index === 0}
                        sizes="(max-width: 1024px) 50vw, 25vw"
                        className="object-cover"
                      />
                    </div>
                  ),
                )}
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-1.5 rounded-[1.45rem] bg-gradient-to-t from-[#0B2C49]/55 via-transparent to-transparent"
              />
              <p className="absolute bottom-4 left-5 right-5 text-xs font-medium text-white/85">
                Illustrative care team imagery
              </p>
            </div>

            <div className="absolute -bottom-7 left-4 max-w-[260px] rounded-2xl border border-[#DCE5ED] bg-white/95 p-4 shadow-[0_18px_40px_-24px_rgba(23,59,91,0.5)] backdrop-blur sm:left-6">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E4F8FB] text-[#08B9D1]">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#173B5B]">
                    Care you can trace
                  </p>
                  <p className="mt-0.5 text-xs leading-5 text-[#52718C]">
                    Verified profiles and auditable payments.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="relative bg-white py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#08B9D1]">
              Our Purpose
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#173B5B] sm:text-4xl">
              Why DocSphere exists
            </h2>
            <p className="mt-4 text-base leading-8 text-[#52718C]">
              Healthcare is deeply personal, but finding it should not be
              complicated. We build for the moment a patient needs clarity
              most: who to see, when, how, and what happens next.
            </p>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            {/* Vision */}
            <article className="relative overflow-hidden rounded-[2rem] bg-[#173B5B] p-8 text-white sm:p-10">
              <div
                aria-hidden="true"
                className="absolute -right-16 -top-16 h-56 w-56 rounded-full border border-white/15"
              />
              <div
                aria-hidden="true"
                className="absolute -right-4 -top-4 h-36 w-36 rounded-full border border-dashed border-white/15"
              />
              <div
                aria-hidden="true"
                className="absolute -bottom-20 -left-16 h-52 w-52 rounded-full bg-[#08B9D1]/15 blur-2xl"
              />

              <div className="relative">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-[#7DE3F0] ring-1 ring-white/15">
                  <Eye className="h-6 w-6" />
                </span>

                <h3 className="mt-6 text-2xl font-bold">Our Vision</h3>
                <p className="mt-3 max-w-md text-base leading-8 text-slate-200/90">
                  A world where quality healthcare is not limited by
                  geography, and every patient can reach the right specialist
                  with confidence.
                </p>

                <div className="mt-8 h-px w-full bg-white/15" />
                <p className="mt-5 text-sm leading-7 text-slate-300/85">
                  We imagine care that feels continuous rather than
                  fragmented: one journey, visible from both sides of the
                  consultation.
                </p>
              </div>
            </article>

            {/* Mission */}
            <article className="relative overflow-hidden rounded-[2rem] border border-[#DCE5ED] bg-[#F2F6FA] p-8 sm:p-10">
              <div
                aria-hidden="true"
                className="absolute right-0 top-0 h-40 w-40 bg-[radial-gradient(circle_at_top_right,rgba(8,185,209,0.18),transparent_70%)]"
              />

              <div className="relative">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#08B9D1] shadow-sm ring-1 ring-[#DCE5ED]">
                  <Target className="h-6 w-6" />
                </span>

                <h3 className="mt-6 text-2xl font-bold text-[#173B5B]">
                  Our Mission
                </h3>
                <p className="mt-3 max-w-md text-base leading-8 text-[#52718C]">
                  To connect patients and trusted specialists through a
                  secure, human-centered digital care platform, and to make
                  every step from search to follow-up feel simple.
                </p>

                <div className="mt-8 flex flex-wrap gap-2">
                  {values.map((value) => {
                    const Icon = value.icon;
                    return (
                      <span
                        key={value.label}
                        className="inline-flex items-center gap-2 rounded-full border border-[#DCE5ED] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#173B5B]"
                      >
                        <Icon className="h-3.5 w-3.5 text-[#08B9D1]" />
                        {value.label}
                      </span>
                    );
                  })}
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Healthcare Advisory Team */}
      <section className="border-y border-[#DCE5ED] bg-[#F7FAFC] py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#08B9D1]">
                Guidance
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#173B5B] sm:text-4xl">
                Healthcare Advisory Team
              </h2>
              <p className="mt-4 text-base leading-8 text-[#52718C]">
                Clinical perspective shapes how DocSphere explains care.
                Advisory profiles below represent the disciplines we design
                around.
              </p>
            </div>

            
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {advisoryTeam.map((member, index) => {
              const Icon = member.icon;
              return (
                <article
                  key={member.focus}
                  className={`group overflow-hidden rounded-3xl border border-[#DCE5ED] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#08B9D1]/40 hover:shadow-[0_24px_50px_-30px_rgba(23,59,91,0.45)] ${
                    index % 2 === 1 ? "lg:mt-10" : ""
                  }`}
                >
                  <div className="relative aspect-[4/5] overflow-hidden bg-[#DCE5ED]">
                    <Image
                      src={member.image}
                      alt={`Illustrative portrait representing a ${member.focus} advisory focus`}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition duration-500 group-hover:scale-[1.04]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#0B2C49]/75 via-[#0B2C49]/10 to-transparent"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-[#173B5B] backdrop-blur">
                      Illustrative
                    </span>
                    <div className="absolute bottom-4 left-4 right-4 flex items-center gap-2 text-white">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 ring-1 ring-white/25 backdrop-blur">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-cyan-100/90">
                          Advisory focus
                        </p>
                        <p className="text-sm font-semibold">{member.focus}</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-5">
                    <p className="text-sm leading-6 text-[#52718C]">
                      {member.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>

          <p className="mt-10 max-w-3xl text-xs leading-6 text-[#52718C]">
            These portraits and focus areas are illustrative placeholders.
            No real doctor names, titles or credentials are represented until
            verified advisory data is published.
          </p>
        </div>
      </section>

      {/* Partner Medical Centers */}
      <section className="relative overflow-hidden bg-[#0B2C49] py-20 text-white lg:py-28">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(8,185,209,0.18),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(23,59,91,0.6),transparent_60%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-25 [background-image:radial-gradient(rgba(125,227,240,0.35)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_right,black_10%,transparent_70%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-1/2 h-80 w-80 -translate-y-1/2 rounded-full border border-cyan-200/15"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 top-1/2 h-56 w-56 -translate-y-1/2 rounded-full border border-dashed border-cyan-200/15"
        />

        <div className="relative mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-16 lg:px-10">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-cyan-200/25 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-cyan-100 backdrop-blur">
              <Globe2 className="h-3.5 w-3.5" />
              Collaboration
            </p>

            <h2 className="mt-6 text-3xl font-bold tracking-tight sm:text-4xl">
              Partner Medical Centers
            </h2>
            <p className="mt-4 max-w-lg text-base leading-8 text-slate-200/85">
              Better care is rarely delivered alone. DocSphere is built to
              work alongside the hospitals, labs, telehealth providers and
              community organizations that already serve patients every day.
            </p>

            <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur">
              <p className="flex items-start gap-3 text-sm leading-6 text-slate-200/85">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
                <span>
                  Illustrative partnership categories. Specific partner
                  institutions are not listed until formal agreements are
                  published.
                </span>
              </p>
            </div>

            <Link
              href="/contact"
              className="mt-8 inline-flex h-11 items-center gap-2 rounded-xl bg-[#45dffb] px-5 text-sm font-semibold text-[#10364B] transition hover:bg-[#22CDE4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
            >
              Explore partnership
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {partnerCategories.map((partner) => {
              const Icon = partner.icon;
              return (
                <div
                  key={partner.title}
                  className="group rounded-2xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur transition duration-300 hover:-translate-y-1 hover:border-cyan-300/40 hover:bg-white/10"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-300/15 text-cyan-200 ring-1 ring-cyan-200/20 transition group-hover:bg-cyan-300/25">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 text-base font-semibold text-white">
                    {partner.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-300/80">
                    {partner.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Core Clinical Standards */}
      <section className="bg-white py-20 lg:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20 lg:px-10">
          <div className="self-start lg:sticky lg:top-28">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#08B9D1]">
              Accountability
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#173B5B] sm:text-4xl">
              Core Clinical Standards
            </h2>
            <p className="mt-4 max-w-md text-base leading-8 text-[#52718C]">
              These are the commitments we measure the platform against:
              patient safety, trust, quality care and professional standards.
            </p>

            <div className="mt-8 inline-flex items-center gap-3 rounded-2xl border border-[#DCE5ED] bg-[#F2F6FA] px-5 py-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#08B9D1] ring-1 ring-[#DCE5ED]">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <p className="max-w-[220px] text-sm font-medium leading-6 text-[#173B5B]">
                Built for care that can be questioned, traced and improved.
              </p>
            </div>
          </div>

          <ol className="divide-y divide-[#DCE5ED] border-y border-[#DCE5ED]">
            {clinicalStandards.map((standard) => {
              const Icon = standard.icon;
              return (
                <li
                  key={standard.number}
                  className="group flex gap-5 py-7 transition-colors sm:gap-7"
                >
                  <span className="pt-1 font-mono text-sm font-semibold text-[#08B9D1]">
                    {standard.number}
                  </span>

                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F2F6FA] text-[#173B5B] ring-1 ring-[#DCE5ED] transition duration-300 group-hover:bg-[#173B5B] group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </span>

                  <div>
                    <h3 className="text-lg font-semibold text-[#173B5B]">
                      {standard.title}
                    </h3>
                    <p className="mt-1.5 max-w-xl text-sm leading-7 text-[#52718C]">
                      {standard.description}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="px-5 pb-20 sm:px-8 lg:px-10 lg:pb-28">
        <div className="mx-auto max-w-7xl">
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#173B5B] via-[#0B2C49] to-[#102F49] px-7 py-12 text-white sm:px-12 sm:py-14">
            <div
              aria-hidden="true"
              className="absolute -right-24 -top-24 h-72 w-72 rounded-full border border-white/10"
            />
            <div
              aria-hidden="true"
              className="absolute -right-10 -top-10 h-48 w-48 rounded-full border border-dashed border-white/10"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-[#08B9D1]/15 blur-3xl"
            />

            <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  Ready to experience care beyond boundaries?
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-7 text-slate-200/85 sm:text-base">
                  Find the right specialist, or reach out and tell us what
                  would make your care journey simpler.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/find-specialists"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#45dffb] px-5 text-sm font-semibold text-[#10364B] transition hover:bg-[#22CDE4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                >
                  Find a Specialist
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                >
                  Contact Us
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
