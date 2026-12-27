
"use client";

import { useState, type FormEvent } from "react";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
  ArrowUpRight,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";

import { getApiBaseUrl } from "@/lib/api-base";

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

const ZINDABAZAR_MAP_EMBED_URL =
  "https://www.openstreetmap.org/export/embed.html?bbox=91.8617%2C24.8899%2C91.8757%2C24.8999&layer=mapnik&marker=24.8949%2C91.8687";

const ZINDABAZAR_MAP_LINK =
  "https://www.openstreetmap.org/?mlat=24.8949&mlon=91.8687#map=16/24.8949/91.8687";

type ContactFormFields = {
  name: string;
  email: string;
  subject: string;
  phone: string;
  message: string;
};

const INITIAL_FORM: ContactFormFields = {
  name: "",
  email: "",
  subject: "",
  phone: "",
  message: "",
};

export default function ContactPage() {
  const [form, setForm] = useState<ContactFormFields>(INITIAL_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const name = form.name.trim();
    const email = form.email.trim();
    const subject = form.subject.trim();
    const message = form.message.trim();
    const phone = form.phone.trim();

    if (!name || !email || !subject || !message) {
      toast.error("Please fill in all required fields.");
      return;
    }

    const payload: Record<string, string> = { name, email, subject, message };
    if (phone) payload.phone = phone;

    setIsSubmitting(true);

    try {
      const response = await fetch(`${getApiBaseUrl()}/contact`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = (await response.json().catch(() => null)) as
        | { success?: boolean; message?: string; errors?: string[] }
        | null;

      if (!response.ok || !result?.success) {
        const validationMessage =
          Array.isArray(result?.errors) && result.errors.length > 0
            ? result.errors[0]
            : null;
        throw new Error(
          validationMessage ||
            result?.message ||
            "Could not send your message. Please try again.",
        );
      }

      toast.success(result.message || "Your message has been received.");
      setForm(INITIAL_FORM);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not send your message. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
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

            {/* Location reference map */}
            <div className="mt-10">
              <p className="text-sm font-semibold text-[#173B5B]">
                Location Reference: Zindabazar, Sylhet, Bangladesh
              </p>
              <p className="mt-1 text-xs leading-5 text-[#52718C]">
                Map shown for location reference only. This is not DocSphere&apos;s
                physical office.
              </p>

              <div className="mt-4 overflow-hidden rounded-2xl border border-[#DCE5ED] bg-white shadow-sm">
                <div className="aspect-[4/3] w-full sm:aspect-video">
                  <iframe
                    title="Location reference map: Zindabazar, Sylhet, Bangladesh"
                    src={ZINDABAZAR_MAP_EMBED_URL}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="h-full w-full border-0"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#DCE5ED] bg-[#F8FAFC] px-4 py-3">
                  <p className="text-xs text-[#52718C]">
                    Interactive map powered by OpenStreetMap.
                  </p>
                  <a
                    href={ZINDABAZAR_MAP_LINK}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#173B5B] transition hover:text-[#08B9D1]"
                  >
                    Open larger map
                    <ArrowUpRight size={14} />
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
                  value={form.name}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  className="w-full rounded-xl border border-[#DCE5ED] bg-white px-4 py-3.5 text-sm text-[#173B5B] outline-none transition placeholder:text-[#52718C]/60 focus:border-[#173B5B] focus:ring-2 focus:ring-[#173B5B]/10 disabled:cursor-not-allowed disabled:opacity-60"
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
                  value={form.email}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  className="w-full rounded-xl border border-[#DCE5ED] bg-white px-4 py-3.5 text-sm text-[#173B5B] outline-none transition placeholder:text-[#52718C]/60 focus:border-[#173B5B] focus:ring-2 focus:ring-[#173B5B]/10 disabled:cursor-not-allowed disabled:opacity-60"
                />
              </div>

              {/* Subject */}
              <div>
                <label
                  htmlFor="subject"
                  className="mb-2 block text-sm font-semibold text-[#173B5B]"
                >
                  Subject <span className="text-red-500">*</span>
                </label>

                <input
                  id="subject"
                  name="subject"
                  type="text"
                  placeholder="How can we help?"
                  required
                  maxLength={200}
                  value={form.subject}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  className="w-full rounded-xl border border-[#DCE5ED] bg-white px-4 py-3.5 text-sm text-[#173B5B] outline-none transition placeholder:text-[#52718C]/60 focus:border-[#173B5B] focus:ring-2 focus:ring-[#173B5B]/10 disabled:cursor-not-allowed disabled:opacity-60"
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
                  value={form.phone}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  className="w-full rounded-xl border border-[#DCE5ED] bg-white px-4 py-3.5 text-sm text-[#173B5B] outline-none transition placeholder:text-[#52718C]/60 focus:border-[#173B5B] focus:ring-2 focus:ring-[#173B5B]/10 disabled:cursor-not-allowed disabled:opacity-60"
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
                  value={form.message}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  className="w-full resize-none rounded-xl border border-[#DCE5ED] bg-white px-4 py-3.5 text-sm text-[#173B5B] outline-none transition placeholder:text-[#52718C]/60 focus:border-[#173B5B] focus:ring-2 focus:ring-[#173B5B]/10 disabled:cursor-not-allowed disabled:opacity-60"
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
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#173B5B] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#079DB3] focus:outline-none focus:ring-2 focus:ring-[#173B5B] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    Send Message
                    <Send size={18} strokeWidth={1.8} />
                  </>
                )}
              </button>

              <p className="text-center text-xs leading-5 text-[#52718C]">
                We&apos;ll get back to you at the email address you provide.
              </p>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
