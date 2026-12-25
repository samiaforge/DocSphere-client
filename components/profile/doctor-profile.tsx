"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  BadgeCheck,
  BriefcaseMedical,
  Building2,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  Eye,
  FileText,
  Loader2,
  Mail,
  MapPin,
  RefreshCw,
  RotateCcw,
  Save,
  ShieldCheck,
  Stethoscope,
  Upload,
  UserRound,
  Banknote
} from "lucide-react";


import { normalizeRole } from "@/lib/auth-role";
import {
  buildDoctorProfileUpdateInput,
  DoctorProfileApiError,
  errorMessage,
  fetchMyDoctorProfile,
  isAbortError,
  isSafeProfileImagePath,
  toDoctorProfileFormValues,
  updateMyDoctorProfile,
  updateMyDoctorProfileImage,
  updateMyDoctorProfileMedicalLicenseUrl,
  validateDoctorProfileForm,
  type DoctorProfileFieldErrors,
  type DoctorProfileFormValues,
} from "@/lib/doctor-profile";
import { setDoctorProfileImage } from "@/lib/doctor-profile-image";
import {
  uploadImageToBackend,
  validateImageFile,
} from "@/lib/image-upload";
import { cn } from "@/lib/utils";
import type { DoctorAdminReview, MyDoctorProfile } from "@/types/doctor";

interface DoctorProfileUser {
  name?: string | null;
  email?: string | null;
  role?: unknown;
  image?: string | null;
}

interface DoctorProfileProps {
  user: DoctorProfileUser;
}

type LoadState = "loading" | "success" | "not-found" | "error";

function getInitials(name?: string | null, email?: string | null) {
  const source = (name || email || "D").trim();
  const parts = source.split(/[\s@._-]+/).filter(Boolean);

  if (parts.length === 0) return "DR";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

function roleLabel(value: unknown) {
  const role = normalizeRole(value);
  if (role === "admin") return "Admin";
  if (role === "operator") return "Doctor / Operator";
  if (role === "user") return "Patient";
  return "Not available";
}

function formatDate(value?: string | null) {
  if (!value) return "Not available";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function Avatar({
  src,
  name,
  email,
  className,
}: {
  src?: string | null;
  name?: string | null;
  email?: string | null;
  className?: string;
}) {
  const image = src?.trim();

  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E7F0F7] font-bold text-[#173B5B]",
        className,
      )}
    >
      <span>{getInitials(name, email)}</span>
      {image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image}
          alt={name ? `${name} profile` : "Doctor profile"}
          className="absolute inset-0 h-full w-full object-cover"
          referrerPolicy="no-referrer"
          onError={(event) => {
            event.currentTarget.style.display = "none";
          }}
        />
      )}
    </div>
  );
}

const badgeStyles: Record<string, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-700",
  approved: "border-emerald-200 bg-emerald-50 text-emerald-700",
  rejected: "border-red-200 bg-red-50 text-red-600",
  active: "border-emerald-200 bg-emerald-50 text-emerald-700",
  inactive: "border-slate-200 bg-slate-100 text-slate-600",
};

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize",
        badgeStyles[status] ?? "border-slate-200 bg-slate-100 text-slate-600",
      )}
    >
      {status}
    </span>
  );
}

function InfoTile({
  label,
  value,
  icon,
}: {
  label: string;
  value: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="rounded-lg border border-[#E6EDF4] bg-white p-3">
      <div className="flex items-center gap-1.5 text-[#52718C]">
        {icon}
        <p className="text-[11px] font-semibold tracking-wide uppercase">
          {label}
        </p>
      </div>
      <div className="mt-1.5 text-sm break-words text-[#173B5B]">
        {value === null || value === undefined || value === "" ? "—" : value}
      </div>
    </div>
  );
}

function AdminReviewBlock({
  review,
}: {
  review?: DoctorAdminReview | null;
}) {
  if (!review || (!review.reviewNote && !review.reviewedAt)) {
    return (
      <p className="text-sm text-[#52718C]">
        No administrator review has been recorded yet.
      </p>
    );
  }

  return (
    <div className="space-y-1 text-sm text-[#173B5B]">
      {review.reviewNote ? <p>{review.reviewNote}</p> : null}
      <p className="text-xs text-[#6B8298]">
        Reviewed {formatDate(review.reviewedAt)}
      </p>
    </div>
  );
}

const inputBaseClass =
  "w-full rounded-lg border bg-white px-4 py-2.5 text-sm text-[#173B5B] outline-none transition placeholder:text-[#9AABBA] focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60";

function inputClass(hasError: boolean) {
  return cn(
    inputBaseClass,
    hasError
      ? "border-red-300 focus:border-red-400 focus:ring-red-500/10"
      : "border-[#DCE5ED] focus:border-[#52718C] focus:ring-[#52718C]/10",
  );
}

function FormField({
  id,
  label,
  hint,
  error,
  counter,
  className,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  counter?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <div className="flex items-baseline justify-between gap-3">
        <label
          htmlFor={id}
          className="text-sm font-semibold text-[#173B5B]"
        >
          {label}
        </label>
        {counter ? (
          <span className="text-xs text-[#8295A7]">{counter}</span>
        ) : null}
      </div>

      {hint ? (
        <p className="mt-1 text-xs leading-5 text-[#6B8298]">{hint}</p>
      ) : null}

      <div className="mt-2">{children}</div>

      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs font-medium text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-live="polite">
      <div className="rounded-xl border border-[#DCE5ED] bg-[#F8FAFC] p-5">
        <div className="h-5 w-48 animate-pulse rounded bg-[#E4ECF3]" />
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-16 animate-pulse rounded-lg bg-[#E4ECF3]"
            />
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-[#DCE5ED] bg-white p-5">
        <div className="h-5 w-40 animate-pulse rounded bg-[#E4ECF3]" />
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-11 animate-pulse rounded-lg bg-[#E4ECF3]"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export function DoctorProfile({ user }: DoctorProfileProps) {
  const [profile, setProfile] = useState<MyDoctorProfile | null>(null);
  const [form, setForm] = useState<DoctorProfileFormValues | null>(null);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [fieldErrors, setFieldErrors] =
    useState<DoctorProfileFieldErrors>({});
  const [saveState, setSaveState] = useState<"idle" | "saving">("idle");
  const [saveMessage, setSaveMessage] = useState("");
  const [saveError, setSaveError] = useState("");

  const imageInputRef = useRef<HTMLInputElement>(null);
  const [imageUploadState, setImageUploadState] = useState<
    "idle" | "uploading"
  >("idle");
  const [imageMessage, setImageMessage] = useState("");
  const [imageError, setImageError] = useState("");

  const licenseInputRef = useRef<HTMLInputElement>(null);
  const [licenseUploadState, setLicenseUploadState] = useState<
    "idle" | "uploading"
  >("idle");
  const [licenseMessage, setLicenseMessage] = useState("");
  const [licenseError, setLicenseError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadProfile() {
      setLoadState("loading");
      setLoadError("");

      try {
        const result = await fetchMyDoctorProfile(controller.signal);
        if (!active) return;

        setProfile(result.data);
        setForm(toDoctorProfileFormValues(result.data));
        setDoctorProfileImage(result.data.profileImagePath ?? null);
        setLoadState("success");
      } catch (error) {
        if (!active || isAbortError(error)) return;

        if (error instanceof DoctorProfileApiError && error.status === 404) {
          setProfile(null);
          setForm(null);
          setLoadState("not-found");
          return;
        }

        setLoadError(
          errorMessage(error, "Failed to load your doctor profile."),
        );
        setLoadState("error");
      }
    }

    void loadProfile();

    return () => {
      active = false;
      controller.abort();
    };
  }, [reloadKey]);

  function updateField(field: keyof DoctorProfileFormValues, value: string) {
    setForm((current) =>
      current ? { ...current, [field]: value } : current,
    );
    setFieldErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
    setSaveMessage("");
    setSaveError("");
  }

  function handleReset() {
    if (!profile || saveState === "saving") return;
    setForm(toDoctorProfileFormValues(profile));
    setFieldErrors({});
    setSaveMessage("");
    setSaveError("");
    setImageMessage("");
    setImageError("");
    setLicenseMessage("");
    setLicenseError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form || saveState === "saving") return;

    const errors = validateDoctorProfileForm(form);
    setFieldErrors(errors);
    setSaveMessage("");
    setSaveError("");

    if (Object.keys(errors).length > 0) return;

    setSaveState("saving");

    try {
      const updateResult = await updateMyDoctorProfile(
        buildDoctorProfileUpdateInput(form),
      );

      setSaveMessage(
        updateResult.message || "Your doctor profile has been updated.",
      );

      // Refresh the displayed profile from the API after a successful update.
      try {
        const refreshed = await fetchMyDoctorProfile();
        setProfile(refreshed.data);
        setForm(toDoctorProfileFormValues(refreshed.data));
        setDoctorProfileImage(refreshed.data.profileImagePath ?? null);
        setFieldErrors({});
      } catch {
        setSaveError(
          "Your changes were saved, but the latest profile data could not be reloaded. Refresh the page to see it.",
        );
      }
    } catch (error) {
      setSaveError(
        errorMessage(error, "Unable to update your doctor profile."),
      );
    } finally {
      setSaveState("idle");
    }
  }

  async function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Allow selecting the same file again after a failed attempt.
    event.target.value = "";

    if (
      !file ||
      saveState === "saving" ||
      imageUploadState === "uploading"
    ) {
      return;
    }

    const validationError = validateImageFile(file);
    if (validationError) {
      setImageMessage("");
      setImageError(validationError);
      return;
    }

    setImageMessage("");
    setImageError("");
    setImageUploadState("uploading");

    try {
      // The backend uploads to ImgBB; the API key never reaches the browser.
      const imageUrl = await uploadImageToBackend(file);
      // Persist the returned URL in the existing profileImagePath field.
      await updateMyDoctorProfileImage(imageUrl);

      setForm((current) =>
        current ? { ...current, profileImagePath: imageUrl } : current,
      );
      setProfile((current) =>
        current ? { ...current, profileImagePath: imageUrl } : current,
      );
      setDoctorProfileImage(imageUrl);
      setFieldErrors((current) => {
        if (!current.profileImagePath) return current;
        const next = { ...current };
        delete next.profileImagePath;
        return next;
      });
      setImageMessage("Profile image uploaded and saved.");
    } catch (error) {
      setImageError(
        errorMessage(error, "Unable to upload the profile image."),
      );
    } finally {
      setImageUploadState("idle");
    }
  }

  async function handleLicenseUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Allow selecting the same file again after a failed attempt.
    event.target.value = "";

    if (
      !file ||
      saveState === "saving" ||
      licenseUploadState === "uploading"
    ) {
      return;
    }

    const validationError = validateImageFile(file);
    if (validationError) {
      setLicenseMessage("");
      setLicenseError(validationError);
      return;
    }

    setLicenseMessage("");
    setLicenseError("");
    setLicenseUploadState("uploading");

    try {
      const imageUrl = await uploadImageToBackend(file);
      // Persist the returned URL only in medicalLicenseUrl.
      await updateMyDoctorProfileMedicalLicenseUrl(imageUrl);

      setProfile((current) =>
        current ? { ...current, medicalLicenseUrl: imageUrl } : current,
      );
      setLicenseMessage("Medical license / certificate uploaded and saved.");
    } catch (error) {
      setLicenseError(
        errorMessage(error, "Unable to upload the medical license / certificate."),
      );
    } finally {
      setLicenseUploadState("idle");
    }
  }

  const isSaving = saveState === "saving";
  const isUploading = imageUploadState === "uploading";
  const isLicenseUploading = licenseUploadState === "uploading";
  const imagePreview = form?.profileImagePath ?? profile?.profileImagePath;
  const rawLicenseUrl = profile?.medicalLicenseUrl?.trim() ?? "";
  const licenseUrl = isSafeProfileImagePath(rawLicenseUrl)
    ? rawLicenseUrl
    : null;

  return (
    <main className="min-h-screen bg-[#F2F6FA] px-4 pb-12 pt-28 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#52718C] transition hover:text-[#173B5B]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>

        <section className="mt-4 overflow-hidden rounded-2xl border border-[#DCE5ED] bg-white shadow-[0_18px_50px_-28px_rgba(23,59,91,0.28)]">
          {/* Profile header */}
          <div className="relative overflow-hidden bg-gradient-to-r from-[#0f2f49] via-[#173B5B] to-[#1a5a7a] px-6 py-8 sm:px-8">
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(34,211,238,0.28),transparent_55%)]"
            />

            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
              <Avatar
                src={imagePreview}
                name={user.name}
                email={user.email}
                className="h-20 w-20 text-xl text-white ring-4 ring-cyan-300/30 ring-offset-2 ring-offset-[#173B5B]"
              />

              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-100/75">
                  Doctor Profile
                </p>

                <h1 className="mt-2 truncate text-2xl font-bold text-white sm:text-3xl">
                  {user.name || "DocSphere Doctor"}
                </h1>

                <p className="mt-1 text-sm text-cyan-50/80">
                  {profile?.specialtyTitle ||
                    (loadState === "loading"
                      ? "Loading professional details..."
                      : "Specialist profile")}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {profile ? (
                    <>
                      <StatusBadge status={profile.applicationStatus} />
                      <StatusBadge status={profile.accountStatus} />
                      {profile.isVerifiedBadge ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-cyan-200/40 bg-cyan-50/15 px-2.5 py-0.5 text-xs font-semibold text-cyan-50">
                          <BadgeCheck className="h-3.5 w-3.5" />
                          Verified
                        </span>
                      ) : null}
                    </>
                  ) : null}
                </div>
              </div>
            </div>
          </div>

          {/* Profile body */}
          <div className="p-6 sm:p-8">
            {loadState === "loading" && <ProfileSkeleton />}

            {loadState === "error" && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-600">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
                  <div>
                    <p className="font-semibold">
                      Could not load your doctor profile.
                    </p>
                    <p className="mt-1">{loadError}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setReloadKey((current) => current + 1)}
                  className="mt-4 inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100"
                >
                  <RefreshCw className="h-4 w-4" />
                  Try again
                </button>
              </div>
            )}

            {loadState === "not-found" && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
                <p className="font-semibold">
                  No doctor profile is linked to this account.
                </p>
                <p className="mt-1">
                  Doctor profiles are created during specialist registration
                  and reviewed by an administrator. If you believe this is a
                  mistake, contact support.
                </p>
                <button
                  type="button"
                  onClick={() => setReloadKey((current) => current + 1)}
                  className="mt-4 inline-flex items-center gap-2 rounded-lg border border-amber-200 bg-white px-4 py-2 text-sm font-semibold text-amber-800 transition hover:bg-amber-100"
                >
                  <RefreshCw className="h-4 w-4" />
                  Try again
                </button>
              </div>
            )}

            {loadState === "success" && profile && form && (
              <div className="space-y-5">
                {/* Read-only account and verification details */}
                <section
                  aria-labelledby="account-heading"
                  className="rounded-xl border border-[#DCE5ED] bg-[#F8FAFC] p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-[#173B5B]">
                      <ShieldCheck className="h-5 w-5" />
                      <h2
                        id="account-heading"
                        className="text-base font-semibold"
                      >
                        Account &amp; verification
                      </h2>
                    </div>
                    <span className="rounded-full border border-[#DCE5ED] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#52718C]">
                      Read only
                    </span>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    <InfoTile
                      label="Full name"
                      value={user.name || "Not available"}
                      icon={<UserRound className="h-3.5 w-3.5" />}
                    />
                    <InfoTile
                      label="Email address"
                      value={user.email || "Not available"}
                      icon={<Mail className="h-3.5 w-3.5" />}
                    />
                    <InfoTile
                      label="Better Auth role"
                      value={roleLabel(user.role)}
                      icon={<ShieldCheck className="h-3.5 w-3.5" />}
                    />
                    <InfoTile
                      label="Department"
                      value={profile.department}
                      icon={<Building2 className="h-3.5 w-3.5" />}
                    />
                    <InfoTile
                      label="Application status"
                      value={<StatusBadge status={profile.applicationStatus} />}
                    />
                    <InfoTile
                      label="Account status"
                      value={<StatusBadge status={profile.accountStatus} />}
                    />
                    <InfoTile
                      label="Verified badge"
                      value={
                        profile.isVerifiedBadge ? (
                          <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                            <BadgeCheck className="h-4 w-4" /> Verified
                          </span>
                        ) : (
                          "Not verified"
                        )
                      }
                    />
                    <InfoTile
                      label="Profile completed"
                      value={profile.profileCompleted ? "Yes" : "No"}
                    />
                    <InfoTile
                      label="Last updated"
                      value={formatDate(profile.updatedAt)}
                      icon={<CalendarDays className="h-3.5 w-3.5" />}
                    />
                  </div>

                  <div className="mt-3 rounded-lg border border-[#E6EDF4] bg-white p-3">
                    <p className="text-[11px] font-semibold tracking-wide text-[#8CA0B3] uppercase">
                      Admin review
                    </p>
                    <div className="mt-1.5">
                      <AdminReviewBlock review={profile.adminReview} />
                    </div>
                  </div>

                  <p className="mt-3 text-xs leading-5 text-[#6B8298]">
                    Name, email, role, department, application status, account
                    status, verified badge and admin review are managed by
                    DocSphere administrators and cannot be edited here.
                  </p>
                </section>

                {/* Editable professional profile */}
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="rounded-xl border border-[#DCE5ED] bg-white p-5 sm:p-6"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E7F0F7] text-[#173B5B]">
                      <Stethoscope className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-semibold text-[#173B5B]">
                        Professional profile
                      </h2>
                      <p className="mt-1 text-sm text-[#52718C]">
                        Update the information patients see when browsing
                        specialists.
                      </p>
                    </div>
                  </div>

                  {saveMessage && (
                    <div
                      role="status"
                      className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{saveMessage}</span>
                    </div>
                  )}

                  {saveError && (
                    <div
                      role="alert"
                      className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600"
                    >
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{saveError}</span>
                    </div>
                  )}

                  <div className="mt-5 grid gap-5 sm:grid-cols-2">
                    <FormField
                      id="profileImagePath"
                      label="Profile image"
                      hint="Upload an image from your device (stored on ImgBB) or paste a public image path such as /doctors/your-name.jpg."
                      error={fieldErrors.profileImagePath}
                      className="sm:col-span-2"
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                        <Avatar
                          src={imagePreview}
                          name={user.name}
                          email={user.email}
                          className="h-16 w-16 text-base"
                        />

                        <div className="min-w-0 flex-1 space-y-2">
                          <div className="flex flex-col gap-2 sm:flex-row">
                            <input
                              id="profileImagePath"
                              type="text"
                              value={form.profileImagePath}
                              onChange={(event) =>
                                updateField(
                                  "profileImagePath",
                                  event.target.value,
                                )
                              }
                              placeholder="/doctors/your-name.jpg or https://i.ibb.co/..."
                              disabled={isSaving || isUploading}
                              aria-invalid={Boolean(
                                fieldErrors.profileImagePath,
                              )}
                              aria-describedby={
                                fieldErrors.profileImagePath
                                  ? "profileImagePath-error"
                                  : undefined
                              }
                              className={inputClass(
                                Boolean(fieldErrors.profileImagePath),
                              )}
                            />

                            <input
                              ref={imageInputRef}
                              type="file"
                              accept="image/png,image/jpeg,image/webp,image/gif"
                              onChange={handleImageUpload}
                              disabled={isSaving || isUploading}
                              className="hidden"
                            />

                            <button
                              type="button"
                              onClick={() => imageInputRef.current?.click()}
                              disabled={isSaving || isUploading}
                              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-[#DCE5ED] bg-white px-4 py-2.5 text-sm font-semibold text-[#173B5B] transition hover:bg-[#F2F6FA] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              {isUploading ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Upload className="h-4 w-4" />
                              )}
                              {isUploading
                                ? "Uploading..."
                                : "Upload from device"}
                            </button>
                          </div>

                          <p className="text-xs text-[#8295A7]">
                            PNG, JPEG, WebP or GIF, up to 5MB.
                          </p>

                          {imageMessage && (
                            <p
                              role="status"
                              className="text-xs font-medium text-emerald-700"
                            >
                              {imageMessage}
                            </p>
                          )}

                          {imageError && (
                            <p
                              role="alert"
                              className="text-xs font-medium text-red-600"
                            >
                              {imageError}
                            </p>
                          )}
                        </div>
                      </div>
                    </FormField>

                    <FormField
                      id="specialtyTitle"
                      label="Specialty title"
                      error={fieldErrors.specialtyTitle}
                    >
                      <input
                        id="specialtyTitle"
                        type="text"
                        value={form.specialtyTitle}
                        onChange={(event) =>
                          updateField("specialtyTitle", event.target.value)
                        }
                        maxLength={120}
                        disabled={isSaving}
                        aria-invalid={Boolean(fieldErrors.specialtyTitle)}
                        aria-describedby={
                          fieldErrors.specialtyTitle
                            ? "specialtyTitle-error"
                            : undefined
                        }
                        className={inputClass(
                          Boolean(fieldErrors.specialtyTitle),
                        )}
                      />
                    </FormField>

                    <FormField
                      id="yearsOfExperience"
                      label="Years of experience"
                      error={fieldErrors.yearsOfExperience}
                    >
                      <input
                        id="yearsOfExperience"
                        type="number"
                        min={0}
                        max={80}
                        step={1}
                        value={form.yearsOfExperience}
                        onChange={(event) =>
                          updateField("yearsOfExperience", event.target.value)
                        }
                        disabled={isSaving}
                        aria-invalid={Boolean(fieldErrors.yearsOfExperience)}
                        aria-describedby={
                          fieldErrors.yearsOfExperience
                            ? "yearsOfExperience-error"
                            : undefined
                        }
                        className={inputClass(
                          Boolean(fieldErrors.yearsOfExperience),
                        )}
                      />
                    </FormField>

                    <FormField
                      id="qualifications"
                      label="Qualifications"
                      hint="Separate multiple qualifications with commas."
                      error={fieldErrors.qualifications}
                      className="sm:col-span-2"
                    >
                      <input
                        id="qualifications"
                        type="text"
                        value={form.qualifications}
                        onChange={(event) =>
                          updateField("qualifications", event.target.value)
                        }
                        placeholder="MBBS, FCPS (Cardiology)"
                        disabled={isSaving}
                        aria-invalid={Boolean(fieldErrors.qualifications)}
                        aria-describedby={
                          fieldErrors.qualifications
                            ? "qualifications-error"
                            : undefined
                        }
                        className={inputClass(
                          Boolean(fieldErrors.qualifications),
                        )}
                      />
                    </FormField>

                    <FormField
                      id="professionalDescription"
                      label="Professional description"
                      hint="Describe your experience, focus areas and approach to care (20–2000 characters)."
                      error={fieldErrors.professionalDescription}
                      counter={`${form.professionalDescription.length}/2000`}
                      className="sm:col-span-2"
                    >
                      <textarea
                        id="professionalDescription"
                        rows={5}
                        maxLength={2000}
                        value={form.professionalDescription}
                        onChange={(event) =>
                          updateField(
                            "professionalDescription",
                            event.target.value,
                          )
                        }
                        disabled={isSaving}
                        aria-invalid={Boolean(
                          fieldErrors.professionalDescription,
                        )}
                        aria-describedby={
                          fieldErrors.professionalDescription
                            ? "professionalDescription-error"
                            : undefined
                        }
                        className={cn(
                          inputClass(
                            Boolean(fieldErrors.professionalDescription),
                          ),
                          "resize-y",
                        )}
                      />
                    </FormField>

                    <FormField
                      id="consultationFeeBDT"
                      label="Consultation fee (BDT)"
                      error={fieldErrors.consultationFeeBDT}
                    >
                      <div className="relative">
                        <Banknote className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#8CA0B3]" />
                        <input
                          id="consultationFeeBDT"
                          type="number"
                          min={0}
                          max={100000}
                          step="any"
                          value={form.consultationFeeBDT}
                          onChange={(event) =>
                            updateField(
                              "consultationFeeBDT",
                              event.target.value,
                            )
                          }
                          disabled={isSaving}
                          aria-invalid={Boolean(
                            fieldErrors.consultationFeeBDT,
                          )}
                          aria-describedby={
                            fieldErrors.consultationFeeBDT
                              ? "consultationFeeBDT-error"
                              : undefined
                          }
                          className={cn(
                            inputClass(
                              Boolean(fieldErrors.consultationFeeBDT),
                            ),
                            "pl-9",
                          )}
                        />
                      </div>
                    </FormField>

                    <FormField
                      id="city"
                      label="City"
                      error={fieldErrors.city}
                    >
                      <div className="relative">
                        <MapPin className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#8CA0B3]" />
                        <input
                          id="city"
                          type="text"
                          value={form.city}
                          onChange={(event) =>
                            updateField("city", event.target.value)
                          }
                          maxLength={80}
                          disabled={isSaving}
                          aria-invalid={Boolean(fieldErrors.city)}
                          aria-describedby={
                            fieldErrors.city ? "city-error" : undefined
                          }
                          className={cn(
                            inputClass(Boolean(fieldErrors.city)),
                            "pl-9",
                          )}
                        />
                      </div>
                    </FormField>

                    <FormField
                      id="medicalLicenseNumber"
                      label="Medical license number"
                      hint="BMDC or equivalent registration number."
                      error={fieldErrors.medicalLicenseNumber}
                    >
                      <div className="relative">
                        <FileText className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#8CA0B3]" />
                        <input
                          id="medicalLicenseNumber"
                          type="text"
                          value={form.medicalLicenseNumber}
                          onChange={(event) =>
                            updateField(
                              "medicalLicenseNumber",
                              event.target.value,
                            )
                          }
                          maxLength={50}
                          disabled={isSaving}
                          aria-invalid={Boolean(
                            fieldErrors.medicalLicenseNumber,
                          )}
                          aria-describedby={
                            fieldErrors.medicalLicenseNumber
                              ? "medicalLicenseNumber-error"
                              : undefined
                          }
                          className={cn(
                            inputClass(
                              Boolean(fieldErrors.medicalLicenseNumber),
                            ),
                            "pl-9",
                          )}
                        />
                      </div>
                    </FormField>

                    <FormField
                      id="medicalLicenseUrl"
                      label="Medical license / certificate"
                      hint="Upload a photo or scan of your medical license or registration certificate for administrator verification (PNG, JPEG, WebP or GIF, up to 5MB)."
                      className="sm:col-span-2"
                    >
                      <div className="flex flex-col gap-4 rounded-lg border border-[#E6EDF4] bg-[#F8FAFC] p-3 sm:flex-row sm:items-center">
                        <div className="flex h-24 w-32 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#DCE5ED] bg-white text-xs text-[#8CA0B3]">
                          {licenseUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={licenseUrl}
                              alt="Medical license / certificate"
                              className="h-full w-full object-contain"
                              referrerPolicy="no-referrer"
                              onError={(event) => {
                                event.currentTarget.style.display = "none";
                              }}
                            />
                          ) : (
                            "No document"
                          )}
                        </div>

                        <div className="min-w-0 flex-1 space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              ref={licenseInputRef}
                              type="file"
                              accept="image/png,image/jpeg,image/webp,image/gif"
                              onChange={handleLicenseUpload}
                              disabled={isSaving || isLicenseUploading}
                              className="hidden"
                            />

                            <button
                              type="button"
                              onClick={() => licenseInputRef.current?.click()}
                              disabled={isSaving || isLicenseUploading}
                              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#DCE5ED] bg-white px-4 py-2.5 text-sm font-semibold text-[#173B5B] transition hover:bg-[#F2F6FA] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              {isLicenseUploading ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Upload className="h-4 w-4" />
                              )}
                              {isLicenseUploading
                                ? "Uploading..."
                                : licenseUrl
                                  ? "Replace document"
                                  : "Upload document"}
                            </button>

                            {licenseUrl && (
                              <a
                                href={licenseUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2.5 text-sm font-semibold text-[#087E8B] transition hover:underline"
                              >
                                <Eye className="h-4 w-4" />
                                View full size
                              </a>
                            )}
                          </div>

                          <p className="text-xs text-[#8295A7]">
                            {licenseUrl
                              ? "Uploaded document is saved to your profile."
                              : "No medical license / certificate uploaded yet."}
                          </p>

                          {licenseMessage && (
                            <p
                              role="status"
                              className="text-xs font-medium text-emerald-700"
                            >
                              {licenseMessage}
                            </p>
                          )}

                          {licenseError && (
                            <p
                              role="alert"
                              className="text-xs font-medium text-red-600"
                            >
                              {licenseError}
                            </p>
                          )}
                        </div>
                      </div>
                    </FormField>

                    <FormField
                      id="clinicAffiliation"
                      label="Clinic affiliation"
                      hint="Optional hospital, clinic or practice name."
                      error={fieldErrors.clinicAffiliation}
                    >
                      <div className="relative">
                        <BriefcaseMedical className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#8CA0B3]" />
                        <input
                          id="clinicAffiliation"
                          type="text"
                          value={form.clinicAffiliation}
                          onChange={(event) =>
                            updateField(
                              "clinicAffiliation",
                              event.target.value,
                            )
                          }
                          maxLength={160}
                          disabled={isSaving}
                          aria-invalid={Boolean(
                            fieldErrors.clinicAffiliation,
                          )}
                          aria-describedby={
                            fieldErrors.clinicAffiliation
                              ? "clinicAffiliation-error"
                              : undefined
                          }
                          className={cn(
                            inputClass(
                              Boolean(fieldErrors.clinicAffiliation),
                            ),
                            "pl-9",
                          )}
                        />
                      </div>
                    </FormField>
                  </div>

                

                  <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-[#EDF2F7] pt-5">
                    <button
                      type="button"
                      onClick={handleReset}
                      disabled={isSaving}
                      className="inline-flex items-center gap-2 rounded-lg border border-[#DCE5ED] bg-white px-4 py-2.5 text-sm font-semibold text-[#52718C] transition hover:bg-[#F2F6FA] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <RotateCcw className="h-4 w-4" />
                      Reset
                    </button>

                    <button
                      type="submit"
                      disabled={isSaving}
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#215888] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#079DB3] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isSaving ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Save className="h-4 w-4" />
                      )}
                      {isSaving ? "Saving..." : "Save changes"}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
