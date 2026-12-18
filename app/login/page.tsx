
"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

type DemoRole = "Patient" | "Doctor" | "Admin";

const DEMO_CREDENTIALS: {
  role: DemoRole;
  email: string;
  password: string;
}[] = [
  { role: "Patient", email: "", password: "" },
  { role: "Doctor", email: "", password: "" },
  { role: "Admin", email: "", password: "" },
];

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const result = await authClient.signIn.email({
        email,
        password,
        callbackURL: "/",
      });

      if (result.error) {
        setError(result.error.message || "Invalid email or password.");
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError("");
    setGoogleLoading(true);

    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/",
      });

      if (result.error) {
        setError(result.error.message || "Google sign-in failed.");
        setGoogleLoading(false);
      }
    } catch {
      setError("Unable to continue with Google.");
      setGoogleLoading(false);
    }
  };

  const handleDemoLogin = (role: DemoRole) => {
    const credentials = DEMO_CREDENTIALS.find(
      (item) => item.role === role
    );

    if (!credentials?.email || !credentials?.password) return;

    setEmail(credentials.email);
    setPassword(credentials.password);
    setError("");
  };

  const hasDemoCredentials = DEMO_CREDENTIALS.some(
    (item) => item.email && item.password
  );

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
                Healthcare Beyond Boundaries
              </p>

              <h1 className="text-4xl font-bold leading-tight text-white xl:text-5xl">
                Your Healthcare Journey,
                <span className="block text-[#BCEAF0]">
                  Connected.
                </span>
              </h1>

              <p className="mt-6 max-w-md text-base leading-8 text-white/75">
                Access healthcare resources, explore specialists,
                and manage your healthcare journey through DocSphere.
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

        {/* Right Login Section */}
        <section className="flex items-center justify-center px-5 py-10 sm:px-10 lg:px-12 xl:px-16">

          <div className="w-full max-w-md">

            {/* Mobile Logo */}
            <Link
              href="/"
              className="mb-10 flex justify-center lg:hidden"
            >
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
                Sign in to your DocSphere account and continue
                your healthcare journey.
              </p>
            </div>

            {/* Login Form */}
            <form onSubmit={handleLogin} className="space-y-5">

              {/* Email */}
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
              <span className="text-xs font-semibold text-[#91A1AF]">
                OR
              </span>
              <div className="h-px flex-1 bg-[#DCE5ED]" />
            </div>

            {/* Google Login */}
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={isLoading || googleLoading}
              className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-[#DCE5ED] bg-white text-sm font-semibold text-[#29465E] transition hover:bg-[#F7F9FB] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <FontAwesomeIcon
                icon={faGoogle}
                className="size-4"
              />
              {googleLoading
                ? "Connecting..."
                : "Continue with Google"}
            </button>

            {/* Quick Demo Credentials */}
            <div className="mt-7 rounded-2xl border border-[#E5EBF0] bg-[#F5F8FA] p-4">

              <div className="mb-3 flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#71869A]">
                  Quick Demo Credentials
                </p>
               
              </div>

              <div className="grid grid-cols-3 gap-2">
                {DEMO_CREDENTIALS.map((item) => (
                  <button
                    key={item.role}
                    type="button"
                    onClick={() => handleDemoLogin(item.role)}
                    className="rounded-lg border border-[#DCE5ED] bg-white px-2 py-2.5 text-xs font-semibold text-[#52718C] transition hover:border-[#52718C] hover:bg-[#EAF1F7] "
                  >
                    {item.role}
                  </button>
                ))}
              </div>

             
            </div>

            {/* Register Link */}
            <p className="mt-7 text-center text-sm text-[#71869A]">
              Do not have an account?{" "}
              <Link
                href="/register"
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
