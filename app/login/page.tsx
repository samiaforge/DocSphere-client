"use client";

import { Suspense, useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faGoogle } from "@fortawesome/free-brands-svg-icons";
import {
  HeartPulse,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  LogIn,
  ShieldCheck,
  UserRound,
  Stethoscope,
  Shield,
} from "lucide-react";
import { authClient, useSession } from "@/lib/auth-client";
import { normalizeRole, type UserRole } from "@/lib/auth-role";

const ROLE_OPTIONS: Array<{
  value: UserRole;
  label: string;
  hint: string;
  icon: typeof UserRound;
}> = [
  { value: "user", label: "Patient", hint: "User account", icon: UserRound },
  {
    value: "operator",
    label: "Doctor / Specialist",
    hint: "Doctor account",
    icon: Stethoscope,
  },
  { value: "admin", label: "Admin", hint: "Admin account", icon: Shield },
];

type ToastState = {
  type: "success" | "error";
  message: string;
} | null;

function safeNextPath(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return "/";
  }
  return value;
}

function roleLabel(role: UserRole) {
  const found = ROLE_OPTIONS.find((item) => item.value === role);
  return found?.label ?? "selected role";
}

function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = safeNextPath(searchParams.get("next"));
  const { data: session, isPending: sessionPending } = useSession();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedRole, setSelectedRole] = useState<UserRole>("user");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState<ToastState>(null);
  const redirectedRef = useRef(false);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Handles Google OAuth return (and any already-authenticated visit): verify actual role
  // from the real Better Auth session and continue to the intended destination.
  useEffect(() => {
    if (sessionPending || redirectedRef.current) return;
    const actualRole = normalizeRole(session?.user?.role);
    if (!actualRole) return;

    redirectedRef.current = true;
    router.replace(nextPath);
    router.refresh();
  }, [session, sessionPending, nextPath, router]);

  const showToast = (nextToast: Exclude<ToastState, null>) => {
    setToast(nextToast);
  };

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const result = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (result.error) {
        const message = "Invalid email or password. Please try again.";
        setError(message);
        return;
      }

      // Verify actual role from the authenticated Better Auth session (never trust form selection).
      const sessionResult = await authClient.getSession();
      const actualRole = normalizeRole(sessionResult.data?.user?.role);

      if (sessionResult.error || !actualRole) {
        await authClient.signOut().catch(() => undefined);
        const message = "Unable to verify your account role. Please try again.";
        setError(message);
        return;
      }

      if (actualRole !== selectedRole) {
        // Do not allow access under the wrong selected role/dashboard context.
        await authClient.signOut().catch(() => undefined);
        const message = `This account is not registered as a ${roleLabel(selectedRole)}. Please select the correct role.`;
        setError(message);
        return;
      }

      showToast({ type: "success", message: "Login successful!" });
      window.setTimeout(() => {
        router.push(nextPath);
        router.refresh();
      }, 450);
      return;
    } catch {
      const message = "Invalid email or password. Please try again.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError("");
    setGoogleLoading(true);

    try {
      // Google OAuth has no role selector; after OAuth return the session effect above
      // verifies the actual authenticated role and continues to the intended destination.
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: `/login?next=${encodeURIComponent(nextPath)}`,
      });

      if (result.error) {
        const message = result.error.message || "Google sign-in failed.";
        setError(message);
        setGoogleLoading(false);
      }
    } catch {
      const message = "Unable to continue with Google.";
      setError(message);
      setGoogleLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F2F6FA] p-3 sm:p-5 lg:p-8">
      {toast && (
        <div
          className="pointer-events-none fixed right-4 top-4 z-[100] w-[min(92vw,380px)]"
          aria-live="polite"
          aria-atomic="true"
        >
          <div
            role={toast.type === "error" ? "alert" : "status"}
            className={`pointer-events-auto rounded-xl border px-4 py-3 text-sm shadow-lg ${
              toast.type === "success"
                ? "border-green-200 bg-green-50 text-green-800"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            {toast.message}
          </div>
        </div>
      )}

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
                Healthcare Beyond Boundaries
              </p>

              <h1 className="text-4xl font-bold leading-tight text-white xl:text-5xl">
                Your Healthcare Journey,
                <span className="block text-[#BCEAF0]">Connected.</span>
              </h1>

              <p className="mt-6 max-w-md text-base leading-8 text-white/75">
                Access healthcare resources, explore specialists, and manage your
                healthcare journey through DocSphere.
              </p>
            </div>

            <div className="flex items-center gap-3 border-t border-white/15 pt-6">
              <div className="flex size-10 items-center justify-center rounded-xl bg-white/10">
                <ShieldCheck className="size-5 text-white" />
              </div>

              <div>
                <p className="text-sm font-semibold text-white">Your account matters</p>
                <p className="text-xs text-white/60">
                  Secure access to your DocSphere account
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Right Login Section */}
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
                <HeartPulse className="size-8 text-[#173B5B]" />
              </div>

              <h2 className="text-3xl font-bold tracking-tight text-[#173B5B]">
                Welcome Back
              </h2>

              <p className="mt-3 text-sm leading-6 text-[#71869A]">
                Sign in to your DocSphere account and continue your healthcare journey.
              </p>
            </div>

            {/* Login Form */}
            <form onSubmit={handleLogin} className="space-y-5">
              {/* Role Selector */}
              <div className="space-y-2">
                <p className="text-sm font-semibold text-[#29465E]">Sign in as</p>
                <div className="grid grid-cols-3 gap-2">
                  {ROLE_OPTIONS.map((option) => {
                    const Icon = option.icon;
                    const active = selectedRole === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setSelectedRole(option.value)}
                        aria-pressed={active}
                        className={`rounded-xl border px-2 py-3 text-center transition ${
                          active
                            ? "border-[#52718C] bg-[#F2F6FA] ring-1 ring-[#52718C]/20"
                            : "border-[#DCE5ED] bg-white hover:bg-[#F8FAFC]"
                        }`}
                      >
                        <Icon
                          className={`mx-auto mb-1.5 h-4 w-4 ${
                            active ? "text-[#173B5B]" : "text-[#52718C]"
                          }`}
                        />
                        <span
                          className={`block text-xs font-semibold leading-tight ${
                            active ? "text-[#173B5B]" : "text-[#35516A]"
                          }`}
                        >
                          {option.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] leading-4 text-[#71869A]">
                  Select the role registered on this account. Access is verified against your actual account role.
                </p>
              </div>

              {/* Email */}
              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-semibold text-[#29465E]">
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

              {/* Password */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="text-sm font-semibold text-[#29465E]"
                  >
                    Password
                  </label>

                  <Link
                    href="/forgot-password"
                    className="text-xs font-semibold text-[#52718C] transition hover:text-[#173B5B]"
                  >
                    Forgot password?
                  </Link>
                </div>

                <div className="relative">
                  <LockKeyhole className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-[#8297A9]" />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-12 w-full rounded-xl border border-[#DCE5ED] bg-white pl-12 pr-12 text-sm text-[#173B5B] outline-none transition placeholder:text-[#A4B2BF] focus:border-[#52718C] focus:ring-4 focus:ring-[#52718C]/10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8297A9] transition hover:text-[#173B5B]"
                  >
                    {showPassword ? (
                      <EyeOff className="size-5" />
                    ) : (
                      <Eye className="size-5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
                >
                  {error}
                </p>
              )}

              {/* Login Button */}
              <button
                type="submit"
                disabled={isLoading || googleLoading}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#08B9D1] text-sm font-bold text-[#10364B] shadow-sm transition hover:bg-[#079CB3] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <LogIn className="size-5" />
                {isLoading ? "Signing in..." : "Login"}
              </button>
            </form>

            {/* Divider */}
            <div className="my-6 flex items-center gap-4">
              <div className="h-px flex-1 bg-[#DCE5ED]" />
              <span className="text-xs font-semibold text-[#91A1AF]">OR</span>
              <div className="h-px flex-1 bg-[#DCE5ED]" />
            </div>

            {/* Google Login */}
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={isLoading || googleLoading}
              className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-[#DCE5ED] bg-white text-sm font-semibold text-[#29465E] transition hover:bg-[#F7F9FB] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <FontAwesomeIcon icon={faGoogle} className="size-4" />
              {googleLoading ? "Connecting..." : "Continue with Google"}
            </button>

            <p className="mt-4 text-center text-xs leading-5 text-[#71869A]">
              Google sign-in uses your actual account role. You&apos;ll be redirected after authentication.
            </p>

            {/* Register Link */}
            <p className="mt-7 text-center text-sm text-[#71869A]">
              Do not have an account?{" "}
              <Link
                href={
                  nextPath === "/"
                    ? "/register"
                    : `/register?next=${encodeURIComponent(nextPath)}`
                }
                className="font-bold text-[#52718C] transition hover:text-[#173B5B]"
              >
                Register here
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F2F6FA]" />}>
      <LoginPageContent />
    </Suspense>
  );
}



