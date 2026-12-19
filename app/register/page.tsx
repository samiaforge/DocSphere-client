"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import {
  ArrowRight,
  Upload,
  UserRound,
  Stethoscope,
  Eye,
  EyeOff,
  Loader2,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faGoogle } from "@fortawesome/free-brands-svg-icons";

type UserRole = "user" | "operator";

const departments = [
  "Cardiology",
  "Neurology",
  "Pediatrics",
  "Dermatology",
  "Orthopedics",
  "General Medicine",
] as const;

function safeNextPath(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return "/";
  }

  return value;
}

function getApiBaseUrl() {
  const configured = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");
  return "http://localhost:5000";
}

function toRootRelativePublicPath(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return null;
  if (trimmed.includes("\\") || trimmed.includes("://") || trimmed.includes("..")) {
    return null;
  }
  if (!/^\/[A-Za-z0-9/_\-.]+$/.test(trimmed)) return null;
  if (!/\.(png|jpg|jpeg|webp|avif|gif|svg)$/i.test(trimmed)) return null;
  return trimmed;
}

async function getVerifiedSessionUserId() {
  const sessionResult = await authClient.getSession();
  const userId = sessionResult.data?.user?.id;
  if (sessionResult.error || typeof userId !== "string" || !userId.trim()) {
    return null;
  }
  return userId;
}

async function createDoctorProfileAfterSignup(payload: {
  department: string;
  specialtyTitle: string;
  qualifications: string[];
  yearsOfExperience: number;
  professionalDescription: string;
  consultationFeeBDT: number;
  medicalLicenseNumber: string;
  profileImagePath?: string;
  city: string;
  clinicAffiliation?: string;
}) {
  const tokenResult = await authClient.token();
  const token = tokenResult.data?.token;
  if (tokenResult.error || !token) {
    throw new Error(
      "Account was created, but the doctor profile could not be created because an authentication token was unavailable. Please sign in and complete your doctor profile.",
    );
  }

  const response = await fetch(`${getApiBaseUrl()}/api/doctors`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  let result: unknown = null;
  try {
    result = await response.json();
  } catch {
    result = null;
  }

  if (!response.ok) {
    const message =
      typeof result === "object" &&
      result !== null &&
      "message" in result &&
      typeof (result as { message?: unknown }).message === "string"
        ? (result as { message: string }).message
        : "Account was created, but doctor profile creation failed. Please sign in and try again.";
    const details =
      typeof result === "object" &&
      result !== null &&
      "errors" in result &&
      Array.isArray((result as { errors?: unknown }).errors)
        ? ((result as { errors: unknown[] }).errors.filter(
            (item): item is string => typeof item === "string",
          ))
        : [];
    throw new Error(details.length > 0 ? `${message} ${details.join(" ")}` : message);
  }
}

function RegisterPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = safeNextPath(searchParams.get("next"));

  const [role, setRole] = useState<UserRole>("user");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  // Doctor credentials
  const [department, setDepartment] = useState<(typeof departments)[number]>("Cardiology");
  const [specialtyTitle, setSpecialtyTitle] = useState("");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [consultationFee, setConsultationFee] = useState("");
  const [clinicAffiliation, setClinicAffiliation] = useState("");
  const [city, setCity] = useState("");
  const [yearsOfExperience, setYearsOfExperience] = useState("");
  const [qualifications, setQualifications] = useState("");
  const [professionalDescription, setProfessionalDescription] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  async function handleImageUpload(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

    if (!apiKey) {
      setError("Image upload is not configured yet.");
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const response = await fetch(
        `https://api.imgbb.com/1/upload?key=${apiKey}`,
        {
          method: "POST",
          body: formData,
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error("Unable to upload image.");
      }

      setImageUrl(result.data.url);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Image upload failed."
      );
    } finally {
      setUploading(false);
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (!/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
      setError(
        "Password must contain at least one uppercase and one lowercase letter."
      );
      return;
    }

    if (role === "operator") {
      if (
        !specialtyTitle.trim() ||
        !licenseNumber.trim() ||
        !consultationFee ||
        !city.trim() ||
        !yearsOfExperience.trim() ||
        !qualifications.trim() ||
        !professionalDescription.trim()
      ) {
        setError("Please complete all required specialist credentials.");
        return;
      }

      const fee = Number(consultationFee);
      if (!Number.isFinite(fee) || fee < 0) {
        setError("Consultation fee must be a valid number.");
        return;
      }

      const experience = Number(yearsOfExperience);
      if (!Number.isInteger(experience) || experience < 0 || experience > 80) {
        setError("Years of experience must be a whole number between 0 and 80.");
        return;
      }

      const qualificationItems = qualifications
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
      if (qualificationItems.length === 0) {
        setError("Please provide at least one qualification.");
        return;
      }

      if (professionalDescription.trim().length < 20) {
        setError("Professional description must be at least 20 characters.");
        return;
      }
    }

    setLoading(true);

    try {
      // Core Better Auth registration (creates the user account).
      // Do not send role/userId for authorization; server defaults role to "user".
      const { error: signUpError } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
      });

      if (signUpError) {
        setError(
          signUpError.message || "Unable to create account. Please try again."
        );
        return;
      }

      const verifiedUserId = await getVerifiedSessionUserId();
      if (!verifiedUserId) {
        setError(
          "Account was created, but the session could not be verified. Please sign in and continue.",
        );
        return;
      }

      if (role === "operator") {
        const qualificationItems = qualifications
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean);
        const safeProfileImagePath = toRootRelativePublicPath(imageUrl);

        const payload: {
          department: string;
          specialtyTitle: string;
          qualifications: string[];
          yearsOfExperience: number;
          professionalDescription: string;
          consultationFeeBDT: number;
          medicalLicenseNumber: string;
          profileImagePath?: string;
          city: string;
          clinicAffiliation?: string;
        } = {
          department,
          specialtyTitle: specialtyTitle.trim(),
          qualifications: qualificationItems,
          yearsOfExperience: Number(yearsOfExperience),
          professionalDescription: professionalDescription.trim(),
          consultationFeeBDT: Number(consultationFee),
          medicalLicenseNumber: licenseNumber.trim(),
          city: city.trim(),
        };

        if (safeProfileImagePath) {
          payload.profileImagePath = safeProfileImagePath;
        }

        const trimmedClinicAffiliation = clinicAffiliation.trim();
        if (trimmedClinicAffiliation) {
          payload.clinicAffiliation = trimmedClinicAffiliation;
        }

        // Phone and external image URLs are collected by the form but are not persisted
        // by the existing doctor backend schema/validation; supported fields only.
        await createDoctorProfileAfterSignup(payload);

        setSuccessMessage(
          "Doctor application submitted successfully. Your account was created with the default Patient role. Doctor access will be available only after profile review and Admin approval."
        );
        return;
      }

      router.push(nextPath);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignIn() {
    setError(null);
    setGoogleLoading(true);

    const { error: googleError } = await authClient.signIn.social({
      provider: "google",
      callbackURL: nextPath,
    });

    if (googleError) {
      setGoogleLoading(false);
      setError(googleError.message || "Unable to continue with Google.");
    }
  }

  
return (
  <div className="flex min-h-svh items-center justify-center bg-[#F2F6FA] px-4 py-8 sm:px-6 lg:px-8">
    <main className="grid w-full max-w-7xl overflow-hidden rounded-2xl border border-[#DCE5ED] bg-white shadow-xl lg:min-h-[760px] lg:grid-cols-[1fr_1.1fr]">

      {/* Left Image Section */}
      <section className="relative hidden min-h-full lg:block">
        <Image
          src="/download.jpeg"
          alt="Healthcare professional"
          fill
          priority
          sizes="(max-width: 1024px) 0px, 50vw"
          className="object-cover object-center"
        />

        {/* Dark Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#102F49]/65 via-[#173B5B]/40 to-[#102F49]/95" />

        {/* Logo + Content */}
        <div className="absolute inset-0 z-10 flex flex-col justify-between p-8 xl:p-10">

          <Link href="/" className="inline-flex w-fit">
            <Image
              src="/logo.png"
              alt="DocSphere"
              width={280}
              height={120}
              priority
              className="h-12 w-auto object-contain brightness-0 invert"
            />
          </Link>

          <div className="max-w-md pb-5">
            <span className="mb-5 inline-flex items-center rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-medium tracking-wide text-white backdrop-blur-md">
              Welcome to DocSphere
            </span>

            <h2 className="text-3xl font-semibold leading-tight tracking-tight text-white xl:text-4xl">
              Better Healthcare Starts With the Right Connection.
            </h2>

            <p className="mt-5 text-sm leading-7 text-white/80 xl:text-base">
              Join DocSphere to explore healthcare services and
              manage your healthcare journey in one place.
            </p>
          </div>
        </div>
      </section>

      {/* Right Registration Section */}
      <section className="flex items-center justify-center px-5 py-9 sm:px-8 lg:px-10 xl:px-12">
        <div className="w-full max-w-[510px]">

          {/* Mobile Logo */}
          <Link href="/" className="mb-6 flex justify-center lg:hidden">
            <Image
              src="/logo.png"
              alt="DocSphere"
              width={280}
              height={120}
              priority
              className="h-11 w-auto object-contain"
            />
          </Link>

          <div className="mb-6">
            <h1 className="text-2xl font-semibold tracking-tight text-[#173B5B] sm:text-3xl">
              Create your DocSphere Account
            </h1>

            <p className="mt-2 text-sm leading-6 text-[#52718C]">
              {role === "operator"
                ? "Start a Doctor application with your DocSphere account. Doctor access is granted only after Admin review and approval."
                : "Register as a Patient, or start a Doctor / Specialist application."}
            </p>
          </div>

          {/* Role Selection */}
          <div className="mb-5 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setRole("user")}
              className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-all ${
                role === "user"
                  ? "border-[#52718C] bg-[#F2F6FA] ring-1 ring-[#52718C]/20"
                  : "border-[#DCE5ED] bg-white hover:bg-[#F8FAFC]"
              }`}
            >
              <UserRound className="h-5 w-5 shrink-0 text-[#173B5B]" />
              <span>
                <span className="block text-sm font-semibold text-[#173B5B]">
                  Patient (User)
                </span>
                <span className="mt-1 block text-xs text-[#52718C]">
                  Explore healthcare services
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => setRole("operator")}
              className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-all ${
                role === "operator"
                  ? "border-[#52718C] bg-[#F2F6FA] ring-1 ring-[#52718C]/20"
                  : "border-[#DCE5ED] bg-white hover:bg-[#F8FAFC]"
              }`}
            >
              <Stethoscope className="h-5 w-5 shrink-0 text-[#173B5B]" />
              <span>
                <span className="block text-sm font-semibold text-[#173B5B]">
                  Doctor / Specialist
                </span>
                <span className="mt-1 block text-xs text-[#52718C]">
                  Start a doctor application (review required)
                </span>
              </span>
            </button>
          </div>

          {role === "operator" && (
            <div className="mb-5 rounded-xl border border-[#BFE7EE] bg-[#F2FBFD] p-4">
              <p className="text-sm font-semibold text-[#173B5B]">
                Doctor application (not immediate doctor access)
              </p>
              <p className="mt-2 text-xs leading-5 text-[#52718C]">
                Submitting this form creates your DocSphere account with the default Patient role and sends your doctor application for review. Doctor access is granted only after profile completion, license submission, and Admin approval.
              </p>
            </div>
          )}

          {/* Google Sign In */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={googleLoading || loading}
            className="flex w-full items-center justify-center gap-3 rounded-xl border border-[#DCE5ED] bg-white px-4 py-3 text-sm font-medium text-[#173B5B] transition-colors hover:bg-[#F2F6FA] disabled:opacity-60"
          >
            {googleLoading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <FontAwesomeIcon icon={faGoogle} className="h-5 w-5" />
            )}
            Continue with Google
          </button>

          <p className="mt-3 text-xs text-[#52718C]">
            {role === "operator"
              ? "Google sign-in creates your account only. You'll still need to submit this doctor application for Admin review."
              : "Google sign-in creates a standard DocSphere account."}
          </p>

          <div className="my-5 flex items-center gap-4">
            <div className="h-px flex-1 bg-[#DCE5ED]" />
            <span className="text-xs text-[#52718C]">
              or register with email
            </span>
            <div className="h-px flex-1 bg-[#DCE5ED]" />
          </div>

          {/* Registration Form */}
          <form onSubmit={onSubmit} className="space-y-4">

            {/* Name + Email */}
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium text-[#173B5B]">
                  Full Name *
                </span>
                <input
                  type="text"
                  name="name"
                  autoComplete="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="mt-2 w-full rounded-lg border border-[#DCE5ED] bg-white px-3.5 py-3 text-sm text-[#263746] outline-none transition focus:border-[#52718C] focus:ring-2 focus:ring-[#52718C]/10"
                />
              </label>

              <label className="block">
                <span className="text-sm font-medium text-[#173B5B]">
                  Email Address *
                </span>
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-2 w-full rounded-lg border border-[#DCE5ED] bg-white px-3.5 py-3 text-sm text-[#263746] outline-none transition focus:border-[#52718C] focus:ring-2 focus:ring-[#52718C]/10"
                />
              </label>
            </div>

            {/* Password + Phone */}
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium text-[#173B5B]">
                  Password *
                </span>

                <div className="relative mt-2">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    autoComplete="new-password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 6 characters (A-Z & a-z)"
                    className="w-full rounded-lg border border-[#DCE5ED] bg-white px-3.5 py-3 pr-11 text-sm text-[#263746] outline-none transition focus:border-[#52718C] focus:ring-2 focus:ring-[#52718C]/10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#52718C]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </label>

              <label className="block">
                <span className="text-sm font-medium text-[#173B5B]">
                  Phone Number
                </span>
                <input
                  type="tel"
                  name="phone"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+8801XXXXXXXXX"
                  className="mt-2 w-full rounded-lg border border-[#DCE5ED] bg-white px-3.5 py-3 text-sm text-[#263746] outline-none transition focus:border-[#52718C] focus:ring-2 focus:ring-[#52718C]/10"
                />
              </label>
            </div>

            {/* Profile Image */}
            <div>
              <label className="block text-sm font-medium text-[#173B5B]">
                Profile Image URL (or Upload via ImgBB)
              </label>

              <div className="mt-2 flex gap-2">
                <input
                  type="url"
                  name="image"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://i.ibb.co/..."
                  className="min-w-0 flex-1 rounded-lg border border-[#DCE5ED] bg-white px-3.5 py-3 text-sm text-[#263746] outline-none transition focus:border-[#52718C] focus:ring-2 focus:ring-[#52718C]/10"
                />

                <label className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-[#DCE5ED] px-3 py-3 text-sm font-medium text-[#173B5B] transition hover:bg-[#F2F6FA]">
                  {uploading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4" />
                  )}
                  <span>{uploading ? "Uploading" : "Upload"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploading}
                    onChange={handleImageUpload}
                  />
                </label>
              </div>
            </div>

            {/* Doctor Credentials */}
            {role === "operator" && (
              <div className="rounded-xl border border-[#DCE5ED] bg-[#F2F6FA] p-4 sm:p-5">
                <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-[#52718C]">
                  Specialist Credentials
                </h3>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-sm font-medium text-[#173B5B]">
                      Department *
                    </span>
                    <select
                      value={department}
                      onChange={(e) => setDepartment(e.target.value as (typeof departments)[number])}
                      required
                      className="mt-2 w-full rounded-lg border border-[#DCE5ED] bg-white px-3 py-3 text-sm text-[#263746] outline-none focus:border-[#52718C]"
                    >
                      {departments.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block">
                    <span className="text-sm font-medium text-[#173B5B]">
                      Specialty Title *
                    </span>
                    <input
                      type="text"
                      value={specialtyTitle}
                      onChange={(e) => setSpecialtyTitle(e.target.value)}
                      required
                      placeholder="e.g. Consultant Cardiologist"
                      className="mt-2 w-full rounded-lg border border-[#DCE5ED] bg-white px-3 py-3 text-sm text-[#263746] outline-none focus:border-[#52718C]"
                    />
                  </label>

                  <label className="block">
                    <span className="text-sm font-medium text-[#173B5B]">
                      BMDC / License Number *
                    </span>
                    <input
                      type="text"
                      value={licenseNumber}
                      onChange={(e) => setLicenseNumber(e.target.value)}
                      required
                      placeholder="BMDC-A-12345"
                      className="mt-2 w-full rounded-lg border border-[#DCE5ED] bg-white px-3 py-3 text-sm text-[#263746] outline-none focus:border-[#52718C]"
                    />
                  </label>

                  <label className="block">
                    <span className="text-sm font-medium text-[#173B5B]">
                      Consultation Fee (BDT) *
                    </span>
                    <input
                      type="number"
                      min="0"
                      value={consultationFee}
                      onChange={(e) => setConsultationFee(e.target.value)}
                      required
                      placeholder="1000"
                      className="mt-2 w-full rounded-lg border border-[#DCE5ED] bg-white px-3 py-3 text-sm text-[#263746] outline-none focus:border-[#52718C]"
                    />
                  </label>

                  <label className="block">
                    <span className="text-sm font-medium text-[#173B5B]">
                      Years of Experience *
                    </span>
                    <input
                      type="number"
                      min="0"
                      max="80"
                      step="1"
                      value={yearsOfExperience}
                      onChange={(e) => setYearsOfExperience(e.target.value)}
                      required
                      placeholder="5"
                      className="mt-2 w-full rounded-lg border border-[#DCE5ED] bg-white px-3 py-3 text-sm text-[#263746] outline-none focus:border-[#52718C]"
                    />
                  </label>

                  <label className="block">
                    <span className="text-sm font-medium text-[#173B5B]">
                      City *
                    </span>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      required
                      placeholder="Dhaka"
                      className="mt-2 w-full rounded-lg border border-[#DCE5ED] bg-white px-3 py-3 text-sm text-[#263746] outline-none focus:border-[#52718C]"
                    />
                  </label>

                  <label className="block sm:col-span-2">
                    <span className="text-sm font-medium text-[#173B5B]">
                      Clinic Affiliation
                    </span>
                    <input
                      type="text"
                      value={clinicAffiliation}
                      onChange={(e) => setClinicAffiliation(e.target.value)}
                      placeholder="Clinic or Hospital Name"
                      className="mt-2 w-full rounded-lg border border-[#DCE5ED] bg-white px-3 py-3 text-sm text-[#263746] outline-none focus:border-[#52718C]"
                    />
                  </label>

                  <label className="block sm:col-span-2">
                    <span className="text-sm font-medium text-[#173B5B]">
                      Qualifications * (comma separated)
                    </span>
                    <input
                      type="text"
                      value={qualifications}
                      onChange={(e) => setQualifications(e.target.value)}
                      required
                      placeholder="MBBS, FCPS (Cardiology)"
                      className="mt-2 w-full rounded-lg border border-[#DCE5ED] bg-white px-3 py-3 text-sm text-[#263746] outline-none focus:border-[#52718C]"
                    />
                  </label>

                  <label className="block sm:col-span-2">
                    <span className="text-sm font-medium text-[#173B5B]">
                      Professional Description *
                    </span>
                    <textarea
                      value={professionalDescription}
                      onChange={(e) => setProfessionalDescription(e.target.value)}
                      required
                      minLength={20}
                      rows={4}
                      placeholder="Briefly describe your experience and areas of care."
                      className="mt-2 w-full rounded-lg border border-[#DCE5ED] bg-white px-3 py-3 text-sm text-[#263746] outline-none focus:border-[#52718C]"
                    />
                  </label>
                </div>
              </div>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </p>
            )}

            {successMessage && (
              <div
                role="status"
                className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800"
              >
                <p>{successMessage}</p>
                <div className="mt-3 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      router.push(nextPath);
                      router.refresh();
                    }}
                    className="rounded-md bg-[#173B5B] px-3 py-2 text-xs font-semibold text-white hover:bg-[#102F49]"
                  >
                    Continue
                  </button>
                  <Link
                    href={nextPath === "/" ? "/login" : `/login?next=`}
                    className="rounded-md border border-[#B7D7C2] px-3 py-2 text-xs font-semibold text-[#173B5B] hover:bg-white"
                  >
                    Go to Sign in
                  </Link>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || googleLoading || uploading || !!successMessage}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#08B9D1] px-6 py-3.5 text-sm font-semibold text-[#10364B] transition-colors hover:bg-[#079CB3] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {role === "operator" ? "Creating account & submitting application..." : "Creating Account..."}
                </>
              ) : (
                <>
                  {role === "operator" ? "Submit Doctor Application" : "Create Account"}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-[#52718C]">
            Already have an account?{" "}
            <Link
              href={
                nextPath === "/"
                  ? "/login"
                  : `/login?next=${encodeURIComponent(nextPath)}`
              }
              className="font-semibold text-[#173B5B] underline underline-offset-4 hover:text-[#52718C]"
            >
              Sign in
            </Link>
          </p>
        </div>
      </section>
    </main>
  </div>
);
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-svh bg-white" />}>
      <RegisterPageContent />
    </Suspense>
  );
}





