"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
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
import { uploadImageToBackend, validateImageFile } from "@/lib/image-upload";
import { isSafeProfileImageReference } from "@/lib/image-url";
import { Toaster } from "@/components/ui/sonner";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faGoogle } from "@fortawesome/free-brands-svg-icons";
import type { RegistrationRole } from "@/types/user";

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
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (!configured) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  }
  return configured.replace(/\/+$/, "");
}

async function getVerifiedSessionUser() {
  const sessionResult = await authClient.getSession();
  const user = sessionResult.data?.user;
  const userId = user?.id;
  if (sessionResult.error || typeof userId !== "string" || !userId.trim()) {
    return null;
  }
  return {
    id: userId,
    email:
      typeof user?.email === "string" ? user.email.trim().toLowerCase() : null,
  };
}

/**
 * Only include `phone` when the user supplied a non-empty value, so Better Auth
 * never writes an empty string over an existing user's phone number.
 */
function optionalPhoneField(value: string): { phone?: string } {
  const trimmed = value.trim();
  return trimmed ? { phone: trimmed } : {};
}

function isExistingAccountError(error: unknown) {
  if (typeof error !== "object" || error === null) return false;

  const record = error as { code?: unknown; message?: unknown };
  if (
    typeof record.code === "string" &&
    record.code.toUpperCase().includes("USER_ALREADY_EXISTS")
  ) {
    return true;
  }

  return (
    typeof record.message === "string" &&
    /user already exists/i.test(record.message)
  );
}

/**
 * Ensures the doctor applicant is authenticated without creating a second
 * account. A previous attempt may already have created the Better Auth
 * account (and session), so retries reuse it or sign in to it and then submit
 * only the doctor application.
 */
async function ensureAccountForDoctorApplication(input: {
  name: string;
  email: string;
  password: string;
  phone: string;
}): Promise<{ ok: true } | { ok: false; message: string }> {
  const normalizedEmail = input.email.trim().toLowerCase();
  const existingSession = await getVerifiedSessionUser();

  if (existingSession?.email === normalizedEmail) {
    return { ok: true };
  }

  const { error: signUpError } = await authClient.signUp.email({
    name: input.name,
    email: input.email,
    password: input.password,
    ...optionalPhoneField(input.phone),
  });

  if (!signUpError) {
    const session = await getVerifiedSessionUser();
    if (!session) {
      return {
        ok: false,
        message:
          "Account was created, but the session could not be verified. Please sign in and continue.",
      };
    }
    return { ok: true };
  }

  if (!isExistingAccountError(signUpError)) {
    return {
      ok: false,
      message:
        signUpError.message || "Unable to create account. Please try again.",
    };
  }

  // The account already exists (e.g. a previous attempt failed while
  // submitting the application). Sign in instead of creating another one.
  const { error: signInError } = await authClient.signIn.email({
    email: input.email,
    password: input.password,
  });

  if (signInError) {
    return {
      ok: false,
      message:
        "An account with this email already exists. Enter its correct password to retry the doctor application, or sign in first.",
    };
  }

  const session = await getVerifiedSessionUser();
  if (!session) {
    return {
      ok: false,
      message:
        "Sign-in succeeded, but the session could not be verified. Please sign in and continue.",
    };
  }

  return { ok: true };
}

async function createDoctorProfileAfterSignup(payload: {
  department: string;
  specialtyTitle: string;
  qualifications: string[];
  yearsOfExperience: number;
  consultationFeeBDT: number;
  medicalLicenseNumber: string;
  medicalLicenseUrl: string;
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

  const response = await fetch(`${getApiBaseUrl()}/specialists`, {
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

  const [role, setRole] = useState<RegistrationRole>("user");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);

  // Doctor credentials
  const [department, setDepartment] = useState<(typeof departments)[number]>("Cardiology");
  const [specialtyTitle, setSpecialtyTitle] = useState("");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [consultationFee, setConsultationFee] = useState("");
  const [clinicAffiliation, setClinicAffiliation] = useState("");
  const [city, setCity] = useState("");
  const [yearsOfExperience, setYearsOfExperience] = useState("");
  const [qualifications, setQualifications] = useState("");

  const medicalLicenseInputRef = useRef<HTMLInputElement>(null);
  const [medicalLicenseFile, setMedicalLicenseFile] = useState<File | null>(
    null,
  );
  const [medicalLicensePreview, setMedicalLicensePreview] = useState<
    string | null
  >(null);
  const [medicalLicenseUrl, setMedicalLicenseUrl] = useState<string | null>(
    null,
  );
  const [medicalLicenseUploadError, setMedicalLicenseUploadError] = useState<
    string | null
  >(null);

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [medicalLicenseUploading, setMedicalLicenseUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doctorApplicationSubmitted, setDoctorApplicationSubmitted] =
    useState(false);

  // After a successful doctor application, let the success toast show briefly
  // before sending the user to the home page.
  useEffect(() => {
    if (!doctorApplicationSubmitted) return;

    const timer = window.setTimeout(() => {
      router.push("/");
      router.refresh();
    }, 1500);

    return () => window.clearTimeout(timer);
  }, [doctorApplicationSubmitted, router]);

  // Release the local preview URL when replaced or when the page unmounts.
  useEffect(() => {
    return () => {
      if (medicalLicensePreview) URL.revokeObjectURL(medicalLicensePreview);
    };
  }, [medicalLicensePreview]);

  function handleMedicalLicenseChange(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      setMedicalLicenseUploadError(validationError);
      return;
    }

    setMedicalLicenseUploadError(null);
    setError(null);
    setMedicalLicenseUrl(null);
    setMedicalLicenseFile(file);
    setMedicalLicensePreview(URL.createObjectURL(file));
  }

  function clearMedicalLicense() {
    if (medicalLicenseInputRef.current) {
      medicalLicenseInputRef.current.value = "";
    }
    setMedicalLicenseFile(null);
    setMedicalLicensePreview(null);
    setMedicalLicenseUrl(null);
    setMedicalLicenseUploadError(null);
    setError(null);
  }

  function handleImageUpload(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setImageFile(file);
    setImageUrl("");
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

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
        !qualifications.trim()
      ) {
        setError("Please complete all required specialist credentials.");
        return;
      }

      if (!medicalLicenseFile && !medicalLicenseUrl) {
        setError("Please upload your medical license or certificate image.");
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

    }

    setLoading(true);

    try {
      if (role === "operator") {
        // Reuse an account created by an earlier attempt (or sign in to it)
        // so a retry submits only the doctor application.
        const account = await ensureAccountForDoctorApplication({
          name: name.trim(),
          email: email.trim(),
          password,
          phone,
        });
        if (!account.ok) {
          setError(account.message);
          return;
        }

        const qualificationItems = qualifications
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean);

        let safeProfileImagePath: string | null = null;
        const manualImageUrl = imageUrl.trim();

        if (manualImageUrl) {
          if (!isSafeProfileImageReference(manualImageUrl)) {
            setError(
              "Profile image must be a public path (/...) or an ImgBB URL (https://i.ibb.co/...).",
            );
            return;
          }
          safeProfileImagePath = manualImageUrl;
        }

        if (imageFile) {
          setUploading(true);
          try {
            // Secure backend endpoint: the ImgBB API key stays on the server.
            safeProfileImagePath = await uploadImageToBackend(imageFile);
          } catch (uploadError) {
            setError(
              uploadError instanceof Error
                ? uploadError.message
                : "Image upload failed.",
            );
            return;
          } finally {
            setUploading(false);
          }
        }

        let savedMedicalLicenseUrl = medicalLicenseUrl;
        if (!savedMedicalLicenseUrl && medicalLicenseFile) {
          setMedicalLicenseUploading(true);
          try {
            savedMedicalLicenseUrl = await uploadImageToBackend(
              medicalLicenseFile,
            );
            setMedicalLicenseUrl(savedMedicalLicenseUrl);
          } catch (uploadError) {
            setMedicalLicenseUploadError(
              uploadError instanceof Error
                ? uploadError.message
                : "Medical license upload failed.",
            );
            return;
          } finally {
            setMedicalLicenseUploading(false);
          }
        }

        if (!savedMedicalLicenseUrl) {
          setError("Please upload your medical license or certificate image.");
          return;
        }

        const payload: {
          department: string;
          specialtyTitle: string;
          qualifications: string[];
          yearsOfExperience: number;
          consultationFeeBDT: number;
          medicalLicenseNumber: string;
          medicalLicenseUrl: string;
          profileImagePath?: string;
          city: string;
          clinicAffiliation?: string;
        } = {
          department,
          specialtyTitle: specialtyTitle.trim(),
          qualifications: qualificationItems,
          yearsOfExperience: Number(yearsOfExperience),
          consultationFeeBDT: Number(consultationFee),
          medicalLicenseNumber: licenseNumber.trim(),
          medicalLicenseUrl: savedMedicalLicenseUrl,
          city: city.trim(),
        };

        if (safeProfileImagePath) {
          payload.profileImagePath = safeProfileImagePath;
        }

        const trimmedClinicAffiliation = clinicAffiliation.trim();
        if (trimmedClinicAffiliation) {
          payload.clinicAffiliation = trimmedClinicAffiliation;
        }

        // Phone is collected by the form but is not persisted by the existing
        // doctor backend schema/validation; supported fields only.
        await createDoctorProfileAfterSignup(payload);

        // Only reached when the application was saved successfully.
        toast.success("Doctor application submitted successfully.");
        setDoctorApplicationSubmitted(true);
        return;
      }

      // Core Better Auth registration (creates the user account).
      // Do not send role/userId for authorization; server defaults role to "user".
      const { error: signUpError } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        ...optionalPhoneField(phone),
      });

      if (signUpError) {
        setError(
          signUpError.message || "Unable to create account. Please try again."
        );
        return;
      }

      const verifiedUser = await getVerifiedSessionUser();
      if (!verifiedUser) {
        setError(
          "Account was created, but the session could not be verified. Please sign in and continue.",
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
    <Toaster position="top-right" richColors />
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
              ? "Create your account with google."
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
                Profile image (upload from device or paste a URL)
              </label>

              <div className="mt-2 flex gap-2">
                <input
                  type="text"
                  name="image"
                  value={imageUrl}
                  onChange={(e) => {
                    setImageUrl(e.target.value);
                    if (e.target.value) setImageFile(null);
                  }}
                  placeholder="https://i.ibb.co/..."
                  className="min-w-0 flex-1 rounded-lg border border-[#DCE5ED] bg-white px-3.5 py-3 text-sm text-[#263746] outline-none transition focus:border-[#52718C] focus:ring-2 focus:ring-[#52718C]/10"
                />

                <label className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-[#DCE5ED] px-3 py-3 text-sm font-medium text-[#173B5B] transition hover:bg-[#F2F6FA]">
                  {uploading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4" />
                  )}
                  <span>
                    {uploading ? "Uploading" : imageFile ? "Change" : "Upload"}
                  </span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    className="hidden"
                    disabled={uploading}
                    onChange={handleImageUpload}
                  />
                </label>
              </div>

              {imageFile ? (
                <p className="mt-2 text-xs text-[#52718C]">
                  Selected: {imageFile.name}
                </p>
              ) : imageUrl ? (
                <div className="mt-2 flex items-center gap-2 text-xs text-[#52718C]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imageUrl}
                    alt="Selected profile"
                    className="h-10 w-10 rounded-full border border-[#DCE5ED] object-cover"
                  />
                  <span className="truncate">{imageUrl}</span>
                </div>
              ) : null}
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

                  <div className="sm:col-span-2">
                    <span className="text-sm font-medium text-[#173B5B]">
                      Medical License / Certificate *
                    </span>
                    <p className="mt-1 text-xs text-[#52718C]">
                      Upload a photo or scan of your medical license or
                      registration certificate for admin verification.
                    </p>

                    <div className="mt-2 flex flex-col gap-3 rounded-lg border border-[#DCE5ED] bg-white p-3 sm:flex-row sm:items-center">
                      <div className="flex h-24 w-32 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#DCE5ED] bg-[#F2F6FA] text-xs text-[#8CA0B3]">
                        {medicalLicensePreview || medicalLicenseUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={medicalLicensePreview || medicalLicenseUrl || ""}
                            alt="Medical license preview"
                            className="h-full w-full object-contain"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        ) : (
                          "No document"
                        )}
                      </div>

                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#DCE5ED] bg-[#F2F6FA] px-3.5 py-2.5 text-sm font-medium text-[#173B5B] transition hover:bg-[#E7F0F7]">
                            {medicalLicenseUploading ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Upload className="h-4 w-4" />
                            )}
                            <span>
                              {medicalLicenseUploading
                                ? "Uploading..."
                                : medicalLicenseFile
                                  ? "Change image"
                                  : "Upload image"}
                            </span>
                            <input
                              ref={medicalLicenseInputRef}
                              type="file"
                              accept="image/png,image/jpeg,image/webp,image/gif"
                              className="hidden"
                              disabled={loading || medicalLicenseUploading}
                              onChange={handleMedicalLicenseChange}
                            />
                          </label>

                          {(medicalLicenseFile || medicalLicenseUrl) && (
                            <button
                              type="button"
                              onClick={clearMedicalLicense}
                              disabled={loading || medicalLicenseUploading}
                              className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#52718C] transition hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              Remove
                            </button>
                          )}
                        </div>

                        <p className="text-xs text-[#8295A7]">
                          PNG, JPEG, WebP or GIF, up to 5MB.
                        </p>

                        {medicalLicenseFile ? (
                          <p
                            role="status"
                            className="truncate text-xs font-medium text-[#173B5B]"
                          >
                            {medicalLicenseUrl
                              ? "Uploaded: "
                              : "Selected: "}
                            {medicalLicenseFile.name}
                          </p>
                        ) : null}

                        {medicalLicenseUploading ? (
                          <p role="status" className="text-xs text-[#52718C]">
                            Uploading medical license to secure storage...
                          </p>
                        ) : null}

                        {medicalLicenseUploadError ? (
                          <p
                            role="alert"
                            className="text-xs font-medium text-red-600"
                          >
                            {medicalLicenseUploadError}
                          </p>
                        ) : null}
                      </div>
                    </div>
                  </div>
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

            <button
              type="submit"
              disabled={
                loading ||
                googleLoading ||
                uploading ||
                medicalLicenseUploading ||
                doctorApplicationSubmitted
              }
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#1d486e] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#2d5980] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {role === "operator"
                    ? uploading || medicalLicenseUploading
                      ? "Uploading images..."
                      : "Creating account & submitting application..."
                    : "Creating Account..."}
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





