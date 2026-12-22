
"use client";

import type { FormEvent } from "react";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
  ArrowUpRight,
} from "lucide-react";

const contactInfo = [
  {
    title: "Location",
    description: "Online healthcare platform",
    icon: MapPin,
  },
  {
    title: "Contact",
    description: "Send us your questions through the contact form.",
    icon: Phone,
  },
  {
    title: "Email",
    description: "support@docsphere.com",
    icon: Mail,
  },
  {
    title: "Hours of operation",
    description: "You can send us an email anytime.",
    icon: Clock,
  },
];

export default function ContactPage() {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const name = formData.get("name");
    const email = formData.get("email");
    const phone = formData.get("phone") || "Not provided";
    const message = formData.get("message");

    const subject = encodeURIComponent(`Contact message from ${name}`);

    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\nPhone: ${phone}\n\nMessage:\n${message}`
    );

    window.location.href = `mailto:support@docsphere.com?subject=${subject}&body=${body}`;
  };

  return (
    <main className="min-h-screen bg-white">
      {/* Page Header */}
      <section className="border-b border-[#DCE5ED] bg-[#F2F6FA]">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-10">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-[#08B9D1]">
            Contact Us
          </p>

          <h1 className="font-serif text-4xl font-bold text-[#173B5B] sm:text-5xl">
            Let&apos;s Start a Conversation
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-7 text-[#52718C]">
            Have a question or need assistance? We&apos;re here to help.
            Reach out to our team and let us know how we can assist you.
          </p>
        </div>
      </section>

      {/* Contact Content */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-2 lg:gap-20">
          {/* Left Side - Contact Information */}
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#F2F6FA] px-4 py-2 text-sm font-medium text-[#173B5B]">
              <span className="h-2 w-2 rounded-full bg-[#08B9D1]" />
              We&apos;re here for you
            </span>

            <h2 className="mt-6 max-w-md font-serif text-2xl font-bold leading-tight text-[#173B5B] sm:text-2xl">
              Always Here to Help You
            </h2>

            <p className="mt-5 max-w-lg text-base leading-8 text-[#52718C]">
              At DocSphere, we believe getting the right support should be
              simple. Whether you have a question about our platform or
              need assistance, feel free to get in touch with us.
            </p>

            {/* Contact Details */}
            <div className="mt-10 space-y-7">
              {contactInfo.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-5"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F2F6FA] text-[#173B5B] transition-colors hover:bg-[#E4F8FB] hover:text-[#08B9D1]">
                      <Icon size={22} strokeWidth={1.7} />
                    </div>

                    <div className="pt-0.5">
                      <h3 className="text-base font-semibold text-[#173B5B]">
                        {item.title}
                      </h3>

                      {item.title === "Email" ? (
                        <a
                          href="mailto:support@docsphere.com"
                          className="mt-1 inline-flex items-center gap-1 text-sm text-[#52718C] transition hover:text-[#08B9D1]"
                        >
                          {item.description}
                          <ArrowUpRight size={14} />
                        </a>
                      ) : (
                        <p className="mt-1 max-w-sm text-sm leading-6 text-[#52718C]">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom Note */}
            <div className="mt-12 rounded-2xl border border-[#DCE5ED] bg-[#F8FAFC] p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E4F8FB] text-[#08B9D1]">
                  <Mail size={19} />
                </div>

                <div>
                  <p className="text-sm font-semibold text-[#173B5B]">
                    Prefer sending an email?
                  </p>
                  <a
                    href="mailto:support@docsphere.com"
                    className="text-sm text-[#52718C] transition hover:text-[#08B9D1]"
                  >
                    support@docsphere.com
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side - Contact Form */}
          <div className="rounded-3xl border border-[#DCE5ED] bg-[#F2F6FA] p-6 shadow-sm sm:p-9">
            {/* Form Header */}
            <div className="mb-8">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-white text-[#08B9D1] shadow-sm">
                <Mail size={22} strokeWidth={1.7} />
              </div>

              <h2 className="font-serif text-3xl font-bold text-[#173B5B]">
                Ready To Get Started?
              </h2>

              <p className="mt-3 text-sm leading-6 text-[#52718C]">
                Have something on your mind? Fill out the form below and
                get in touch with us. Your email address will not be
                published.
              </p>

              <p className="mt-3 text-xs text-[#52718C]">
                Fields marked with{" "}
                <span className="text-red-500">*</span> are required.
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Name */}
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-semibold text-[#173B5B]"
                >
                  Your Name <span className="text-red-500">*</span>
                </label>

                <input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="John Doe"
                  required
                  maxLength={100}
                  autoComplete="name"
                  className="w-full rounded-xl border border-[#DCE5ED] bg-white px-4 py-3.5 text-sm text-[#173B5B] outline-none transition placeholder:text-[#52718C]/60 focus:border-[#173B5B] focus:ring-2 focus:ring-[#173B5B]/10"
                />
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-[#173B5B]"
                >
                  Email Address <span className="text-red-500">*</span>
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  required
                  maxLength={254}
                  autoComplete="email"
                  className="w-full rounded-xl border border-[#DCE5ED] bg-white px-4 py-3.5 text-sm text-[#173B5B] outline-none transition placeholder:text-[#52718C]/60 focus:border-[#173B5B] focus:ring-2 focus:ring-[#173B5B]/10"
                />
              </div>

              {/* Phone */}
              <div>
                <label
                  htmlFor="phone"
                  className="mb-2 block text-sm font-semibold text-[#173B5B]"
                >
                  Phone Number
                </label>

                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  placeholder="Enter your number"
                  maxLength={20}
                  autoComplete="tel"
                  className="w-full rounded-xl border border-[#DCE5ED] bg-white px-4 py-3.5 text-sm text-[#173B5B] outline-none transition placeholder:text-[#52718C]/60 focus:border-[#173B5B]focus:ring-2 focus:ring-[#173B5B]/10"
                />
              </div>

              {/* Message */}
              <div>
                <label
                  htmlFor="message"
                  className="mb-2 block text-sm font-semibold text-[#173B5B]"
                >
                  Message <span className="text-red-500">*</span>
                </label>

                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  placeholder="Write a message..."
                  required
                  maxLength={2000}
                  className="w-full resize-none rounded-xl border border-[#DCE5ED] bg-white px-4 py-3.5 text-sm text-[#173B5B] outline-none transition placeholder:text-[#52718C]/60 focus:border-[#173B5B] focus:ring-2 focus:ring-[#173B5B]/10"
                />
              </div>

              {/* Terms and Privacy */}
              <div className="flex items-start gap-3">
                <input
                  id="terms"
                  type="checkbox"
                  required
                  className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-[#173B5B]"
                />

                <label
                  htmlFor="terms"
                  className="cursor-pointer text-sm leading-6 text-[#52718C]"
                >
                  I accept the{" "}
                  <a
                    href="/terms"
                    className="font-semibold text-[#173B5B] underline underline-offset-2 transition hover:text-[#173B5B]"
                  >
                    Terms
                  </a>{" "}
                  and{" "}
                  <a
                    href="/privacy"
                    className="font-semibold text-[#173B5B] underline underline-offset-2 transition hover:text-[#173B5B]"
                  >
                    Privacy Policy
                  </a>
                  .
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#173B5B] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#079DB3] focus:outline-none focus:ring-2 focus:ring-[#173B5B] focus:ring-offset-2"
              >
                Send Message
                <Send size={18} strokeWidth={1.8} />
              </button>

              <p className="text-center text-xs leading-5 text-[#52718C]">
                Your message will be prepared in your default email
                application.
              </p>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
