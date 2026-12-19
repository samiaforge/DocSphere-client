"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, HeartPulse, Loader2, Mail, ShieldCheck } from "lucide-react";

import { authClient } from "@/lib/auth-client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const result = await authClient.requestPasswordReset({
        email: email.trim(),
      });

      if (result.error) {
        setError(
          result.error.message ||
            "Unable to send a reset link right now. Please try again.",
        );
        return;
      }

      // Neutral confirmation: do not reveal whether the email is registered.
      setSubmitted(true);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F2F6FA] p-3 sm:p-5 lg:p-8">
      <div className="mx-auto grid min-h-[calc(100vh-24px)] max-w-7xl overflow-hidden rounded-3xl bg-white shadow-[0_20px_70px_-25px_rgba(23,59,91,0.18)] sm:min-h-[calc(100vh-40px)] lg:grid-cols-2 lg:sm:min-h-[calc(100vh-64px)]">
        {/* Left Image Section */}
        <section className="relative hidden min-h-[650px] overflow-hidden lg:block">
          <Image
            src="/download.jpeg"
            alt="Healthcare professional"
            fill
            priority
            sizes="(max-width: 1024px) 0px, 50vw"
            className="object-cover"
          />

          {/* Navy overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#102F4A]/95 via-[#173B5B]/65 to-[#0C263E]/30" />

          {/* Content */}
          <div className="relative z-10 flex h-full flex-col justify-between p-10 xl:p-14">
            <Link href="/" className="inline-flex w-fit items-center">
              <Image
                src="/logo.png"
                alt="DocSphere"
                width={280}
                height={120}
                className="h-12 w-auto object-contain brightness-0 invert"
              />
            </Link>

            <div className="max-w-lg">
              <div className="mb-6 flex size-14 items-center justify-center rounded-2xl border border-white/20 bg-white/10 backdrop-blur-xl">
                <HeartPulse className="size-8 text-white" />
              </div>

              <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-white/70">
                Account Recovery
              </p>

              <h1 className="text-4xl font-bold leading-tight text-white xl:text-5xl">
                Reset your password,
                <span className="block text-[#BCEAF0]">securely.</span>
              </h1>

              <p className="mt-6 max-w-md text-base leading-8 text-white/75">
                We&apos;ll help you get back to your DocSphere account. Enter
                your email address and we&apos;ll send you a password reset
                link.
              </p>
            </div>

            <div className="flex items-center gap-3 border-t border-white/15 pt-6">
              <div className="flex size-10 items-center justify-center rounded-xl bg-white/10">
                <ShieldCheck className="size-5 text-white" />
              </div>

              <div>
                <p className="text-sm font-semibold text-white">
                  Your account matters
                </p>
                <p className="text-xs text-white/60">
                  Secure access to your DocSphere account
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Right Form Section */}
        <section className="flex items-center justify-center px-5 py-10 sm:px-10 lg:px-12 xl:px-16">
          <div className="w-full max-w-md">
            {/* Mobile Logo */}
            <Link href="/" className="mb-10 flex justify-center lg:hidden">
              <Image
                src="/logo.png"
                alt="DocSphere"
                width={280}
                height={120}
                className="h-12 w-auto object-contain"
              />
            </Link>

            {/* Header */}
            <div className="mb-8 text-center">
              <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl bg-[#EAF1F7]">
                <Mail className="size-8 text-[#173B5B]" />
              </div>

              <h2 className="text-3xl font-bold tracking-tight text-[#173B5B]">
                Forgot Password?
              </h2>

              <p className="mt-3 text-sm leading-6 text-[#71869A]">
                Enter the email address associated with your account and
                we&apos;ll send you a link to reset your password.
              </p>
            </div>

            {submitted ? (
              <div
                role="status"
                className="rounded-2xl border border-[#DCE5ED] bg-[#F5F8FA] p-6"
              >
                <p className="text-sm font-semibold text-[#173B5B]">
                  Check your email
                </p>
                <p className="mt-2 text-sm leading-6 text-[#52718C]">
                  If an account exists for{" "}
                  <span className="font-medium text-[#173B5B]">{email}</span>,
                  a password reset link has been sent. Please check your inbox
                  and spam folder.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setError("");
                  }}
                  className="mt-4 text-sm font-semibold text-[#52718C] underline underline-offset-4 transition hover:text-[#173B5B]"
                >
                  Use a different email
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <label
                    htmlFor="email"
                    className="text-sm font-semibold text-[#29465E]"
                  >
                    Email Address
                  </label>

                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-[#8297A9]" />

                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="h-12 w-full rounded-xl border border-[#DCE5ED] bg-white pl-12 pr-4 text-sm text-[#173B5B] outline-none transition placeholder:text-[#A4B2BF] focus:border-[#52718C] focus:ring-4 focus:ring-[#52718C]/10"
                    />
                  </div>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#08B9D1] text-sm font-bold text-[#10364B] shadow-sm transition hover:bg-[#079CB3] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="size-5 animate-spin" />
                      Sending reset link...
                    </>
                  ) : (
                    "Send Reset Link"
                  )}
                </button>
              </form>
            )}

            <p className="mt-7 text-center text-sm text-[#71869A]">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 font-bold text-[#52718C] transition hover:text-[#173B5B]"
              >
                <ArrowLeft className="size-4" />
                Back to Login
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
