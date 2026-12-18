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
    <footer className="bg-[#52718C] text-white">
      <div className="mx-auto max-w-7xl px-6 pt-14 pb-8 lg:px-8">
        {/* Main Footer */}
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-5">
            <Link href="/" className="inline-flex items-center">
              <Image
                src="/logo.png"
                alt="DocSphere"
                width={180}
                height={80}
                className="h-11 w-auto object-contain"
              />
            </Link>

            <p className="max-w-xs text-sm leading-7 text-white/85">
              Healthcare Beyond Boundaries. Connecting patients
              with trusted medical specialists through accessible
              and intelligent healthcare services.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-5 text-base font-semibold">
              Quick Links
            </h3>

            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-white/80 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="mb-5 text-base font-semibold">
              Company
            </h3>

            <ul className="space-y-3">
              {companyLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-white/80 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Social */}
          <div>
            <h3 className="mb-5 text-base font-semibold">
              Get in Touch
            </h3>

            <div className="space-y-4 text-sm text-white/85">
              <div className="flex items-center gap-3">
                <Mail size={17} />
                <span>support@docsphere.com</span>
              </div>

              <div className="flex items-center gap-3">
                <Phone size={17} />
                <span>Contact support for assistance</span>
              </div>

              <div className="flex items-center gap-3">
                <MapPin size={17} />
                <span>Healthcare Beyond Boundaries</span>
              </div>
            </div>

            <div className="mt-6">
              <h4 className="mb-3 text-sm font-semibold">
                Follow Us
              </h4>

              <div className="flex items-center gap-3">
  <a
    href="https://www.facebook.com/"
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Facebook"
    className="rounded-full border border-white/25 p-2.5 transition-colors hover:bg-white/15"
  >
    <FontAwesomeIcon icon={faFacebookF} className="h-[17px] w-[17px]" />
  </a>

  <a
    href="https://www.instagram.com/"
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Instagram"
    className="rounded-full border border-white/25 p-2.5 transition-colors hover:bg-white/15"
  >
    <FontAwesomeIcon icon={faInstagram} className="h-[17px] w-[17px]" />
  </a>

  <a
    href="https://www.linkedin.com/"
    target="_blank"
    rel="noopener noreferrer"
    aria-label="LinkedIn"
    className="rounded-full border border-white/25 p-2.5 transition-colors hover:bg-white/15"
  >
    <FontAwesomeIcon icon={faLinkedinIn} className="h-[17px] w-[17px]" />
  </a>

  <a
    href="https://x.com/"
    target="_blank"
    rel="noopener noreferrer"
    aria-label="X"
    className="rounded-full border border-white/25 p-2.5 transition-colors hover:bg-white/15"
  >
    <FontAwesomeIcon icon={faXTwitter} className="h-[17px] w-[17px]" />
  </a>
</div>
            </div>
          </div>
        </div>

        

        {/* Copyright */}
        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-white/20 pt-6 text-center sm:flex-row sm:text-left">
          <p className="text-xs text-white/75">
            © {new Date().getFullYear()} DocSphere. All rights reserved.
          </p>

          <p className="text-xs text-white/75">
            Healthcare Beyond Boundaries.
          </p>
        </div>
      </div>
    </footer>
  );
}
