"use client"
import Image from "next/image";
import Link from "next/link";
import {
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faFacebookF,
  faInstagram,
  faLinkedinIn,
  faXTwitter,
} from "@fortawesome/free-brands-svg-icons";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "Find Specialists", href: "/find-specialists" },
  { label: "Clinics & Departments", href: "/clinics-departments" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "AI Health Assistant", href: "/ai-health-assistant" },
];

const companyLinks = [
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
];

export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-cyan-300/15 bg-gradient-to-br from-[#030917] via-[#0b2c49] to-[#102f49] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(34,211,238,0.16),transparent_55%)]"
      />

      <div className="relative mx-auto max-w-7xl px-6 pt-14 pb-8 lg:px-8">
        {/* Main Footer */}
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-5">
            <Link href="/" className="inline-flex items-center">
              <Image
                src="/logo.png"
                alt="DocSphere"
                width={380}
                height={280}
                className="h-16 w-auto object-contain brightness-0 invert"
              />
            </Link>

            <p className="max-w-xs text-sm leading-7 text-slate-200/75">
              Healthcare Beyond Boundaries. Connecting patients
              with trusted medical specialists through accessible
              and intelligent healthcare services.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-5 text-base font-semibold text-cyan-100">
              Quick Links
            </h3>

            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-200/75 transition-colors hover:text-cyan-200"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="mb-5 text-base font-semibold text-cyan-100">
              Company
            </h3>

            <ul className="space-y-3">
              {companyLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-200/75 transition-colors hover:text-cyan-200"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Social */}
          <div>
            <h3 className="mb-5 text-base font-semibold text-cyan-100">
              Get in Touch
            </h3>

            <div className="space-y-4 text-sm text-slate-200/75">
              <div className="flex items-center gap-3">
                <Mail size={17} className="shrink-0 text-cyan-300" />
                <span>support@docsphere.com</span>
              </div>

              <div className="flex items-center gap-3">
                <Phone size={17} className="shrink-0 text-cyan-300" />
                <span>Contact support for assistance</span>
              </div>

              <div className="flex items-center gap-3">
                <MapPin size={17} className="shrink-0 text-cyan-300" />
                <span>Healthcare Beyond Boundaries</span>
              </div>
            </div>

            <div className="mt-6">
              <h4 className="mb-3 text-sm font-semibold text-cyan-100">
                Follow Us
              </h4>

              <div className="flex items-center gap-3">
  <a
    href="https://www.facebook.com/"
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Facebook"
    className="rounded-full border border-cyan-200/25 bg-white/[0.04] p-2.5 text-cyan-100 transition-colors hover:border-cyan-300/60 hover:bg-cyan-300/15 hover:text-white"
  >
    <FontAwesomeIcon icon={faFacebookF} className="h-[17px] w-[17px]" />
  </a>

  <a
    href="https://www.instagram.com/"
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Instagram"
    className="rounded-full border border-cyan-200/25 bg-white/[0.04] p-2.5 text-cyan-100 transition-colors hover:border-cyan-300/60 hover:bg-cyan-300/15 hover:text-white"
  >
    <FontAwesomeIcon icon={faInstagram} className="h-[17px] w-[17px]" />
  </a>

  <a
    href="https://www.linkedin.com/"
    target="_blank"
    rel="noopener noreferrer"
    aria-label="LinkedIn"
    className="rounded-full border border-cyan-200/25 bg-white/[0.04] p-2.5 text-cyan-100 transition-colors hover:border-cyan-300/60 hover:bg-cyan-300/15 hover:text-white"
  >
    <FontAwesomeIcon icon={faLinkedinIn} className="h-[17px] w-[17px]" />
  </a>

  <a
    href="https://x.com/"
    target="_blank"
    rel="noopener noreferrer"
    aria-label="X"
    className="rounded-full border border-cyan-200/25 bg-white/[0.04] p-2.5 text-cyan-100 transition-colors hover:border-cyan-300/60 hover:bg-cyan-300/15 hover:text-white"
  >
    <FontAwesomeIcon icon={faXTwitter} className="h-[17px] w-[17px]" />
  </a>
</div>
            </div>
          </div>
        </div>

        

                {/* Medical disclaimer */}
        <p className="mt-10 border-t border-cyan-100/15 pt-6 text-xs leading-6 text-slate-300/70">
          <span className="font-semibold text-slate-200/85">Medical Disclaimer:</span>{" "}
          DocSphere provides general health information and care coordination tools and does not replace professional medical advice, diagnosis, or treatment. In an emergency, call your local emergency number or seek immediate medical care.
        </p>

        {/* Copyright */}
        <div className="mt-4 flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <p className="text-xs text-slate-300/70">
            © {new Date().getFullYear()} DocSphere. All rights reserved.
          </p>

          <p className="text-xs text-slate-300/70">
            Healthcare Beyond Boundaries.
          </p>
        </div>
      </div>
    </footer>
  );
}
