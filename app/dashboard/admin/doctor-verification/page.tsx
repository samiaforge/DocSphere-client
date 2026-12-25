"use client"

import { useEffect, useState, type ReactNode } from "react"
import {
  AlertTriangle,
  Ban,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  FileText,
  Loader2,
  Mail,
  MapPin,
  PlayCircle,
  RefreshCw,
  Search,
  Stethoscope,
  ZoomIn,
  XCircle,
} from "lucide-react"
import { toast } from "sonner"

import { authClient } from "@/lib/auth-client"
import { isSafeProfileImageReference } from "@/lib/image-url"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { Toaster } from "@/components/ui/sonner"
import { Textarea } from "@/components/ui/textarea"
import type {
  ActionName,
  BadgeStatus,
  DoctorDetail,
  DoctorListItem,
  ReviewMode,
} from "@/types/admin"
import type { ApiEnvelope, ListMeta } from "@/types/api"

const PAGE_LIMIT = 10
const SEARCH_DEBOUNCE_MS = 400
const MAX_REVIEW_NOTE_LENGTH = 500

function getApiBaseUrl() {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim()
  if (!configured) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured.")
  }
  return configured.replace(/\/+$/, "")
}

async function getAdminToken() {
  const tokenResult = await authClient.token()
  const token = tokenResult.data?.token

  if (tokenResult.error || !token) {
    throw new Error("Your session has expired. Please sign in again.")
  }

  return token
}

async function adminApiRequest<T>(
  path: string,
  options: {
    method?: "GET" | "PATCH"
    body?: unknown
    signal?: AbortSignal
  } = {}
): Promise<{ data: T; message: string; meta?: ListMeta }> {
  const baseUrl = getApiBaseUrl()
  const token = await getAdminToken()
  const hasBody = options.body !== undefined

  const response = await fetch(`${baseUrl}${path}`, {
    method: options.method ?? "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      ...(hasBody ? { "Content-Type": "application/json" } : {}),
    },
    body: hasBody ? JSON.stringify(options.body) : undefined,
    cache: "no-store",
    signal: options.signal,
  })

  let result: ApiEnvelope<T> | null = null
  try {
    result = (await response.json()) as ApiEnvelope<T>
  } catch {
    result = null
  }

  if (!response.ok || !result?.success || result.data === undefined) {
    const message =
      typeof result?.message === "string" && result.message.trim()
        ? result.message
        : `Request failed with status ${response.status}.`
    const details = Array.isArray(result?.errors)
      ? result.errors.filter((item): item is string => typeof item === "string")
      : []

    throw new Error(
      details.length > 0 ? `${message} ${details.join(" ")}` : message
    )
  }

  return {
    data: result.data,
    message: typeof result.message === "string" ? result.message : "",
    meta: result.meta,
  }
}

function isAbortError(error: unknown) {
  return (
    (error instanceof DOMException && error.name === "AbortError") ||
    (error instanceof Error && error.name === "AbortError")
  )
}

function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error && error.message.trim()
    ? error.message
    : fallback
}

function getInitials(name: string | null) {
  if (!name) return "DR"
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "DR"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

function formatFee(value: number) {
  return `৳${value.toLocaleString()}`
}

function formatDate(value?: string | null) {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"

  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

function StatusBadge({ status }: { status: BadgeStatus }) {
  const styles: Record<BadgeStatus, string> = {
    pending: "border-amber-200 bg-amber-50 text-amber-700",
    approved: "border-emerald-200 bg-emerald-50 text-emerald-700",
    rejected: "border-red-200 bg-red-50 text-red-600",
    active: "border-emerald-200 bg-emerald-50 text-emerald-700",
    inactive: "border-slate-200 bg-slate-100 text-slate-600",
    banned: "border-red-200 bg-red-50 text-red-600",
    unknown: "border-slate-200 bg-slate-100 text-slate-600",
  }

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize",
        styles[status]
      )}
    >
      {status}
    </span>
  )
}

function DoctorAvatar({
  name,
  image,
  className,
}: {
  name: string | null
  image: string | null
  className?: string
}) {
  const [imageFailed, setImageFailed] = useState(false)
  const showImage = Boolean(image) && !imageFailed

  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E7F0F7] text-sm font-bold text-[#173B5B]",
        className
      )}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image as string}
          alt={name ?? "Doctor"}
          className="h-full w-full object-cover"
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
        />
      ) : (
        getInitials(name)
      )}
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: ReactNode }) {
  const display =
    value === null || value === undefined || value === "" ? "—" : value

  return (
    <div className="rounded-lg border border-[#E6EDF4] bg-[#F8FAFC] p-3">
      <p className="text-[11px] font-semibold tracking-wide text-[#8CA0B3] uppercase">
        {label}
      </p>
      <div className="mt-1 text-sm break-words text-[#173B5B]">{display}</div>
    </div>
  )
}

function DetailSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Skeleton className="h-16 w-16 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-4 w-64 max-w-full" />
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {Array.from({ length: 8 }).map((_, index) => (
          <Skeleton key={index} className="h-16 w-full rounded-lg" />
        ))}
      </div>
    </div>
  )
}

function DetailContent({
  doctor,
  onToggleVerified,
  verificationUpdating,
}: {
  doctor: DoctorDetail
  onToggleVerified: (next: boolean) => void
  verificationUpdating: boolean
}) {
  const [previewOpen, setPreviewOpen] = useState(false)
  const licenseDocument = doctor.licenseDocumentRef
  const licenseIsLink =
    typeof licenseDocument === "string" && /^https?:\/\//i.test(licenseDocument)
  const rawMedicalLicenseUrl = doctor.medicalLicenseUrl?.trim() ?? ""
  const medicalLicenseUrl = isSafeProfileImageReference(rawMedicalLicenseUrl)
    ? rawMedicalLicenseUrl
    : null
  const canToggleVerified = doctor.applicationStatus === "approved"

  return (
    <div>
      <div className="flex items-start gap-4">
        <DoctorAvatar
          name={doctor.name}
          image={doctor.profileImagePath ?? doctor.profileImage}
          className="h-16 w-16 text-base"
        />

        <div className="min-w-0 flex-1">
          <h3 className="truncate text-xl font-bold text-[#173B5B]">
            {doctor.name ?? "Unnamed doctor"}
          </h3>
          <p className="mt-1 flex items-center gap-1.5 truncate text-sm text-[#52718C]">
            <Mail size={14} className="shrink-0" />
            {doctor.email ?? "No email on file"}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <StatusBadge status={doctor.applicationStatus} />
            <StatusBadge status={doctor.accountStatus} />
            {doctor.isVerifiedBadge && (
              <span className="inline-flex items-center gap-1 rounded-full border border-cyan-200 bg-cyan-50 px-2.5 py-0.5 text-xs font-semibold text-cyan-700">
                <CheckCircle2 size={12} /> Verified badge
              </span>
            )}
          </div>
        </div>
      </div>

      <section className="mt-6">
        <h4 className="text-sm font-semibold text-[#173B5B]">
          Professional information
        </h4>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <InfoRow label="Department" value={doctor.department} />
          <InfoRow label="Specialty" value={doctor.specialtyTitle} />
          <InfoRow
            label="Consultation fee"
            value={formatFee(doctor.consultationFeeBDT)}
          />
          <InfoRow
            label="Experience"
            value={`${doctor.yearsOfExperience} ${
              doctor.yearsOfExperience === 1 ? "year" : "years"
            }`}
          />
          <InfoRow
            label="Medical license no."
            value={doctor.medicalLicenseNumber}
          />
          <InfoRow label="City" value={doctor.city} />
          <InfoRow
            label="Clinic affiliation"
            value={doctor.clinicAffiliation}
          />
          <InfoRow
            label="Qualifications"
            value={
              doctor.qualifications.length > 0
                ? doctor.qualifications.join(", ")
                : null
            }
          />
          <div className="sm:col-span-2">
            <InfoRow
              label="Professional description"
              value={doctor.professionalDescription}
            />
          </div>
          <div className="sm:col-span-2">
            <p className="text-[11px] font-semibold tracking-wide text-[#8CA0B3] uppercase">
              License Document
            </p>

            {medicalLicenseUrl ? (
              <div className="mt-2 space-y-3 rounded-lg border border-[#E6EDF4] bg-[#F8FAFC] p-3">
                <button
                  type="button"
                  onClick={() => setPreviewOpen(true)}
                  aria-label="Preview medical license document full size"
                  className="group block w-full overflow-hidden rounded-lg border border-[#DCE5ED] bg-white"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={medicalLicenseUrl}
                    alt="Submitted medical license / certificate"
                    referrerPolicy="no-referrer"
                    className="mx-auto max-h-56 w-full object-contain transition group-hover:opacity-90"
                  />
                </button>

                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setPreviewOpen(true)}
                  >
                    <ZoomIn size={14} /> View full size
                  </Button>
                  <a
                    href={medicalLicenseUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#087E8B] underline underline-offset-2"
                  >
                    <ExternalLink size={13} /> Open in new tab
                  </a>
                </div>

                <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
                  <DialogContent className="flex max-h-[90vh] max-w-4xl flex-col overflow-auto bg-white p-5">
                    <DialogHeader>
                      <DialogTitle className="text-[#173B5B]">
                        License Document — {doctor.name ?? "Doctor"}
                      </DialogTitle>
                    </DialogHeader>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={medicalLicenseUrl}
                      alt="Submitted medical license / certificate full size"
                      referrerPolicy="no-referrer"
                      className="mx-auto max-h-[75vh] max-w-full object-contain"
                    />
                    <div className="flex justify-end">
                      <a
                        href={medicalLicenseUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#087E8B] underline underline-offset-2"
                      >
                        <ExternalLink size={13} /> Open in new tab
                      </a>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            ) : (
              <div className="mt-2 rounded-lg border border-dashed border-[#DCE5ED] bg-[#F8FAFC] p-4">
                <div className="flex items-center gap-2 text-sm text-[#52718C]">
                  <FileText size={16} className="shrink-0" />
                  <span>No medical license / certificate document uploaded.</span>
                </div>
                {licenseDocument ? (
                  <p className="mt-2 text-xs text-[#6B8298]">
                    {licenseIsLink ? (
                      <a
                        href={licenseDocument}
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium text-[#087E8B] underline underline-offset-2"
                      >
                        Open legacy document reference
                      </a>
                    ) : (
                      `Legacy document reference: ${licenseDocument}`
                    )}
                  </p>
                ) : null}
              </div>
            )}
          </div>
          <InfoRow label="Profile image path" value={doctor.profileImagePath} />
        </div>
      </section>

      <section className="mt-6">
        <h4 className="text-sm font-semibold text-[#173B5B]">
          Account &amp; verification
        </h4>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <InfoRow label="Better Auth role" value={doctor.account.role} />
          <InfoRow
            label="Account status"
            value={<StatusBadge status={doctor.account.status} />}
          />
          <InfoRow
            label="Email verified"
            value={
              doctor.account.emailVerified === null
                ? null
                : doctor.account.emailVerified
                  ? "Yes"
                  : "No"
            }
          />
          <InfoRow
            label="Profile completed"
            value={doctor.profileCompleted ? "Yes" : "No"}
          />
          <InfoRow
            label="Doctor account status"
            value={<StatusBadge status={doctor.accountStatus} />}
          />
          <InfoRow
            label="Application status"
            value={<StatusBadge status={doctor.applicationStatus} />}
          />
          <div className="rounded-lg border border-[#E6EDF4] bg-[#F8FAFC] p-3 sm:col-span-2">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold tracking-wide text-[#8CA0B3] uppercase">
                  Verified badge
                </p>
                <p className="mt-1 text-sm text-[#173B5B]">
                  {doctor.isVerifiedBadge
                    ? "ON — the badge is shown on public doctor listings."
                    : "OFF — no badge is shown on public doctor listings."}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <span
                  className={cn(
                    "text-xs font-bold",
                    doctor.isVerifiedBadge ? "text-cyan-700" : "text-[#8CA0B3]"
                  )}
                >
                  {doctor.isVerifiedBadge ? "ON" : "OFF"}
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={doctor.isVerifiedBadge}
                  aria-label="Toggle verified badge"
                  onClick={() => onToggleVerified(!doctor.isVerifiedBadge)}
                  disabled={!canToggleVerified || verificationUpdating}
                  className={cn(
                    "relative h-6 w-11 rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-60",
                    doctor.isVerifiedBadge ? "bg-cyan-600" : "bg-slate-300"
                  )}
                >
                  <span
                    className={cn(
                      "absolute top-0.5 left-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-white shadow transition-transform",
                      doctor.isVerifiedBadge && "translate-x-5"
                    )}
                  >
                    {verificationUpdating && (
                      <Loader2 className="h-3 w-3 animate-spin text-cyan-700" />
                    )}
                  </span>
                </button>
              </div>
            </div>

            {!canToggleVerified && (
              <p className="mt-2 text-xs text-[#8CA0B3]">
                Only approved applications can change the verified badge.
              </p>
            )}
          </div>
        </div>
      </section>

      {doctor.adminReview && (
        <section className="mt-6">
          <h4 className="text-sm font-semibold text-[#173B5B]">
            Latest admin review
          </h4>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <InfoRow
              label="Reviewed at"
              value={formatDate(doctor.adminReview.reviewedAt)}
            />
            <InfoRow
              label="Reviewed by (user id)"
              value={doctor.adminReview.reviewedByUserId}
            />
            <div className="sm:col-span-2">
              <InfoRow
                label="Review note"
                value={doctor.adminReview.reviewNote}
              />
            </div>
          </div>
        </section>
      )}

      <section className="mt-6">
        <h4 className="text-sm font-semibold text-[#173B5B]">Timeline</h4>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <InfoRow label="Applied on" value={formatDate(doctor.createdAt)} />
          <InfoRow label="Last updated" value={formatDate(doctor.updatedAt)} />
        </div>
      </section>
    </div>
  )
}

export default function DoctorVerificationPage() {
  const [searchInput, setSearchInput] = useState("")
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [refreshKey, setRefreshKey] = useState(0)

  const [items, setItems] = useState<DoctorListItem[]>([])
  const [meta, setMeta] = useState<ListMeta | null>(null)
  const [listState, setListState] = useState<"loading" | "success" | "error">(
    "loading"
  )
  const [listError, setListError] = useState("")

  const [sheetOpen, setSheetOpen] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [detail, setDetail] = useState<DoctorDetail | null>(null)
  const [detailState, setDetailState] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle")
  const [detailError, setDetailError] = useState("")
  const [detailRefreshKey, setDetailRefreshKey] = useState(0)

  const [actionState, setActionState] = useState<ActionName | null>(null)
  const [reviewMode, setReviewMode] = useState<ReviewMode | null>(null)
  const [reviewNote, setReviewNote] = useState("")
  const [reviewNoteError, setReviewNoteError] = useState("")

  // Debounce the search box so typing does not fire a request per keystroke.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim())
      setPage(1)
    }, SEARCH_DEBOUNCE_MS)

    return () => window.clearTimeout(timer)
  }, [searchInput])

  // Server-side paginated list of every doctor application (all statuses).
  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function loadApplications() {
      setListState("loading")
      setListError("")

      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(PAGE_LIMIT),
        })
        if (search) params.set("search", search)

        const result = await adminApiRequest<DoctorListItem[]>(
          `/admin/doctors?${params.toString()}`,
          { signal: controller.signal }
        )

        if (!active) return
        setItems(result.data)
        setMeta(result.meta ?? null)
        setListState("success")
      } catch (error) {
        if (!active || isAbortError(error)) return
        setItems([])
        setMeta(null)
        setListError(errorMessage(error, "Failed to load doctor applications."))
        setListState("error")
      }
    }

    void loadApplications()

    return () => {
      active = false
      controller.abort()
    }
  }, [page, search, refreshKey])

  // Load full details for the selected application.
  useEffect(() => {
    if (!sheetOpen || !selectedId) return

    const controller = new AbortController()
    let active = true

    async function loadDetail() {
      setDetailState("loading")
      setDetailError("")

      try {
        const result = await adminApiRequest<DoctorDetail>(
          `/admin/doctors/${selectedId}`,
          { signal: controller.signal }
        )

        if (!active) return
        setDetail(result.data)
        setDetailState("success")
      } catch (error) {
        if (!active || isAbortError(error)) return
        setDetail(null)
        setDetailError(
          errorMessage(error, "Failed to load doctor application details.")
        )
        setDetailState("error")
      }
    }

    void loadDetail()

    return () => {
      active = false
      controller.abort()
    }
  }, [sheetOpen, selectedId, detailRefreshKey])

  function openDoctor(id: string) {
    setSelectedId(id)
    setDetail(null)
    setDetailState("idle")
    setDetailError("")
    setReviewMode(null)
    setReviewNote("")
    setReviewNoteError("")
    setSheetOpen(true)
  }

  function handleSheetOpenChange(open: boolean) {
    setSheetOpen(open)
    if (!open) {
      setSelectedId(null)
      setDetail(null)
      setDetailState("idle")
      setDetailError("")
      setReviewMode(null)
      setReviewNote("")
      setReviewNoteError("")
    }
  }

  function refreshAfterDecision() {
    // Approved/rejected rows stay in the list, so always reload in place.
    setRefreshKey((current) => current + 1)
  }

  function openReview(mode: ReviewMode) {
    setReviewMode(mode)
    setReviewNote("")
    setReviewNoteError("")
  }

  function cancelReview() {
    if (actionState) return
    setReviewMode(null)
    setReviewNote("")
    setReviewNoteError("")
  }

  async function submitReview() {
    if (!detail || !reviewMode || actionState) return

    const note = reviewNote.trim()

    if (reviewMode === "reject" && !note) {
      setReviewNoteError("A review note is required when rejecting.")
      return
    }

    if (note.length > MAX_REVIEW_NOTE_LENGTH) {
      setReviewNoteError(
        `The review note must be at most ${MAX_REVIEW_NOTE_LENGTH} characters.`
      )
      return
    }

    setReviewNoteError("")
    setActionState(reviewMode)

    try {
      const result = await adminApiRequest<DoctorDetail>(
        `/admin/doctors/${detail._id}/${reviewMode}`,
        {
          method: "PATCH",
          body: note ? { reviewNote: note } : {},
        }
      )

      setDetail(result.data)
      setReviewMode(null)
      setReviewNote("")
      toast.success(
        result.message ||
          (reviewMode === "approve"
            ? "Doctor application approved."
            : "Doctor application rejected.")
      )
      refreshAfterDecision()
    } catch (error) {
      toast.error(errorMessage(error, "The application could not be updated."))
    } finally {
      setActionState(null)
    }
  }

  async function runStatusAction(action: "suspend" | "reactivate") {
    if (!detail || actionState) return

    setActionState(action)

    try {
      const result = await adminApiRequest<DoctorDetail>(
        `/admin/doctors/${detail._id}/${action}`,
        { method: "PATCH" }
      )

      setDetail(result.data)
      toast.success(
        result.message ||
          (action === "suspend"
            ? "Doctor account suspended."
            : "Doctor account reactivated.")
      )
      setRefreshKey((current) => current + 1)
    } catch (error) {
      toast.error(errorMessage(error, "The account could not be updated."))
    } finally {
      setActionState(null)
    }
  }

  async function updateVerifiedBadge(next: boolean) {
    if (!detail || actionState) return

    setActionState("verification")

    try {
      const result = await adminApiRequest<DoctorDetail>(
        `/admin/doctors/${detail._id}/verification`,
        {
          method: "PATCH",
          body: { isVerifiedBadge: next },
        }
      )

      setDetail(result.data)
      toast.success(result.message || "Verified badge updated.")
      setRefreshKey((current) => current + 1)
    } catch (error) {
      toast.error(
        errorMessage(error, "The verified badge could not be updated.")
      )
    } finally {
      setActionState(null)
    }
  }

  const total = meta?.total ?? 0
  const currentPage = meta?.page ?? page
  const totalPages = meta?.totalPages ?? 0
  const pageSize = meta?.limit ?? PAGE_LIMIT
  const rangeStart = total === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const rangeEnd = Math.min(currentPage * pageSize, total)

  return (
    <div className="bg-[#F2F6FA] p-5 md:p-8">
      {/* Header */}
      <div className="mb-8">
        <p className="mb-2 text-sm font-medium text-[#52718C]">
          Admin Dashboard / Doctor Verification
        </p>

        <h1 className="text-2xl font-bold text-[#173B5B] md:text-3xl">
          Doctor Verification
        </h1>

        <p className="mt-2 text-sm text-[#52718C]">
          Review and manage doctor applications submitted to DocSphere.
        </p>
      </div>

      {/* Main Card */}
      <div className="overflow-hidden rounded-xl border border-[#DCE5ED] bg-white shadow-sm">
        {/* Card Header */}
        <div className="flex flex-col gap-4 border-b border-[#DCE5ED] p-5 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#173B5B]">
              Doctor Applications
            </h2>
            <p className="mt-1 text-sm text-[#52718C]">
              Review applications and verify credentials.
            </p>
          </div>

          {/* Search */}
          <div className="relative w-full md:max-w-xs">
            <Search
              size={18}
              className="pointer-events-none absolute top-1/2 left-3 z-10 -translate-y-1/2 text-[#8CA0B3]"
            />
            <Input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search name, email or license..."
              aria-label="Search doctor applications"
              className="h-10 w-full rounded-lg border-[#DCE5ED] bg-white py-2.5 pr-4 pl-10 text-sm text-[#173B5B] outline-none placeholder:text-[#8CA0B3] focus-visible:border-[#52718C] focus-visible:ring-[#52718C]/10"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left">
            <thead>
              <tr className="bg-[#F7F9FC] text-xs font-semibold tracking-wide text-[#52718C] uppercase">
                <th className="px-5 py-4">Specialist</th>
                <th className="px-5 py-4">Department &amp; Clinics</th>
                <th className="px-5 py-4">Reg. No.</th>
                <th className="px-5 py-4">Fee</th>
                <th className="px-5 py-4">Verification</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody>
              {listState === "loading" &&
                Array.from({ length: 5 }).map((_, rowIndex) => (
                  <tr
                    key={`skeleton-${rowIndex}`}
                    className="border-t border-[#EEF3F8]"
                  >
                    {Array.from({ length: 6 }).map((__, cellIndex) => (
                      <td key={cellIndex} className="px-5 py-5">
                        <Skeleton className="h-4 w-full max-w-[150px]" />
                      </td>
                    ))}
                  </tr>
                ))}

              {listState === "error" && (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center">
                    <div className="flex flex-col items-center">
                      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
                        <AlertTriangle size={26} className="text-red-500" />
                      </div>
                      <h3 className="text-base font-semibold text-[#173B5B]">
                        Failed to load applications
                      </h3>
                      <p className="mt-2 max-w-md text-sm text-[#8CA0B3]">
                        {listError}
                      </p>
                      <Button
                        variant="outline"
                        className="mt-4 border-[#DCE5ED]"
                        onClick={() => setRefreshKey((current) => current + 1)}
                      >
                        <RefreshCw /> Try again
                      </Button>
                    </div>
                  </td>
                </tr>
              )}

              {listState === "success" && items.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-20 text-center">
                    <div className="flex flex-col items-center">
                      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#F2F6FA]">
                        <Stethoscope size={26} className="text-[#52718C]" />
                      </div>

                      <h3 className="text-base font-semibold text-[#173B5B]">
                        {search
                          ? "No applications match your search"
                          : "No doctor applications"}
                      </h3>

                      <p className="mt-2 max-w-sm text-sm text-[#8CA0B3]">
                        {search
                          ? `No doctor applications were found for “${search}”.`
                          : "Doctor applications will appear here."}
                      </p>

                      {search && (
                        <Button
                          variant="outline"
                          className="mt-4 border-[#DCE5ED]"
                          onClick={() => setSearchInput("")}
                        >
                          Clear search
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              )}

              {listState === "success" &&
                items.map((item) => (
                  <tr
                    key={item._id}
                    className="border-t border-[#EEF3F8] transition hover:bg-[#FAFCFE]"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <DoctorAvatar
                          name={item.name}
                          image={item.profileImagePath ?? item.profileImage}
                          className="h-10 w-10"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[#173B5B]">
                            {item.name ?? "Unnamed doctor"}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-[#8CA0B3]">
                            <Mail size={12} className="shrink-0" />
                            {item.email ?? "No email on file"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium text-[#173B5B]">
                        {item.department}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-[#8CA0B3]">
                        <Building2 size={12} className="shrink-0" />
                        {item.clinicAffiliation ?? "No clinic affiliation"}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-[#8CA0B3]">
                        <MapPin size={12} className="shrink-0" />
                        {item.city}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span className="text-sm font-medium text-[#173B5B]">
                        {item.medicalLicenseNumber}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span className="text-sm font-semibold text-[#173B5B]">
                        {formatFee(item.consultationFeeBDT)}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={item.applicationStatus} />
                      {!item.profileCompleted && (
                        <p className="mt-1.5 text-xs font-medium text-red-500">
                          Profile incomplete
                        </p>
                      )}
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => openDoctor(item._id)}
                        aria-label={`View details for ${item.name ?? "doctor"}`}
                        title="View details"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCE5ED] text-[#52718C] transition hover:border-[#52718C] hover:bg-[#F2F6FA] hover:text-[#173B5B]"
                      >
                        <Eye size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col gap-3 border-t border-[#DCE5ED] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-[#8CA0B3]">
            {listState === "error"
              ? "Applications unavailable"
              : `Showing ${rangeStart}–${rangeEnd} of ${total} applications`}
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={listState === "loading" || !meta?.hasPrevPage}
              aria-label="Previous page"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCE5ED] text-[#52718C] transition hover:border-[#52718C] hover:bg-[#F2F6FA] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ChevronLeft size={18} />
            </button>

            <span className="min-w-20 text-center text-sm font-medium text-[#173B5B]">
              Page {currentPage}
              {totalPages > 0 ? ` of ${totalPages}` : ""}
            </span>

            <button
              type="button"
              onClick={() => setPage((current) => current + 1)}
              disabled={listState === "loading" || !meta?.hasNextPage}
              aria-label="Next page"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCE5ED] text-[#52718C] transition hover:border-[#52718C] hover:bg-[#F2F6FA] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Details Sheet */}
      <Sheet open={sheetOpen} onOpenChange={handleSheetOpenChange}>
        <SheetContent
          side="right"
          className="flex w-full flex-col gap-0 sm:max-w-xl"
        >
          <SheetHeader className="border-b border-[#DCE5ED] p-5 pr-12">
            <SheetTitle className="text-lg text-[#173B5B]">
              Doctor Application
            </SheetTitle>
            <SheetDescription className="text-sm text-[#52718C]">
              Full application details, credentials and account status.
            </SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto p-5">
            {detailState === "loading" && <DetailSkeleton />}

            {detailState === "error" && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                <p className="font-semibold">
                  Could not load this application.
                </p>
                <p className="mt-1">{detailError}</p>
                <Button
                  variant="outline"
                  className="mt-3 border-red-200"
                  onClick={() => setDetailRefreshKey((current) => current + 1)}
                >
                  <RefreshCw /> Try again
                </Button>
              </div>
            )}

            {detailState === "success" && detail && (
              <DetailContent
                key={detail._id}
                doctor={detail}
                onToggleVerified={(next) => void updateVerifiedBadge(next)}
                verificationUpdating={actionState === "verification"}
              />
            )}
          </div>

          {detailState === "success" && detail && (
            <SheetFooter className="border-t border-[#DCE5ED] p-5">
              {reviewMode ? (
                <div className="w-full space-y-3">
                  <div>
                    <Label
                      htmlFor="review-note"
                      className="text-sm font-semibold text-[#173B5B]"
                    >
                      {reviewMode === "approve"
                        ? "Approval note (optional)"
                        : "Rejection reason (required)"}
                    </Label>
                    <p className="mt-1 text-xs leading-5 text-[#8CA0B3]">
                      {reviewMode === "approve"
                        ? "Optionally add context to this decision."
                        : "Explain why this application is being rejected. The applicant will see this note."}
                    </p>
                    <Textarea
                      id="review-note"
                      value={reviewNote}
                      onChange={(event) => {
                        setReviewNote(event.target.value)
                        setReviewNoteError("")
                      }}
                      maxLength={MAX_REVIEW_NOTE_LENGTH}
                      rows={4}
                      disabled={actionState !== null}
                      placeholder={
                        reviewMode === "approve"
                          ? "Credentials verified..."
                          : "Missing or invalid medical license document..."
                      }
                      className="mt-2 bg-white"
                    />
                    <div className="mt-1 flex items-center justify-between gap-3 text-xs">
                      <span className="text-red-600">{reviewNoteError}</span>
                      <span className="text-[#8CA0B3]">
                        {reviewNote.length}/{MAX_REVIEW_NOTE_LENGTH}
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      onClick={cancelReview}
                      disabled={actionState !== null}
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={() => void submitReview()}
                      disabled={actionState !== null}
                      className={
                        reviewMode === "approve"
                          ? "bg-emerald-600 text-white hover:bg-emerald-700"
                          : "bg-red-600 text-white hover:bg-red-700"
                      }
                    >
                      {actionState === reviewMode ? (
                        <Loader2 className="animate-spin" />
                      ) : reviewMode === "approve" ? (
                        <CheckCircle2 />
                      ) : (
                        <XCircle />
                      )}
                      {reviewMode === "approve"
                        ? "Confirm approval"
                        : "Confirm rejection"}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex w-full flex-wrap items-center justify-end gap-2">
                  {detail.applicationStatus === "pending" ? (
                    <>
                      <Button
                        variant="outline"
                        onClick={() => openReview("reject")}
                        disabled={actionState !== null}
                        className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                      >
                        <XCircle /> Reject
                      </Button>
                      <Button
                        onClick={() => openReview("approve")}
                        disabled={actionState !== null}
                        className="bg-emerald-600 text-white hover:bg-emerald-700"
                      >
                        <CheckCircle2 /> Approve
                      </Button>
                    </>
                  ) : detail.applicationStatus === "approved" ? (
                    detail.accountStatus === "active" ? (
                      <Button
                        variant="destructive"
                        onClick={() => void runStatusAction("suspend")}
                        disabled={actionState !== null}
                      >
                        {actionState === "suspend" ? (
                          <Loader2 className="animate-spin" />
                        ) : (
                          <Ban />
                        )}
                        Suspend account
                      </Button>
                    ) : (
                      <Button
                        onClick={() => void runStatusAction("reactivate")}
                        disabled={actionState !== null}
                        className="bg-emerald-600 text-white hover:bg-emerald-700"
                      >
                        {actionState === "reactivate" ? (
                          <Loader2 className="animate-spin" />
                        ) : (
                          <PlayCircle />
                        )}
                        Reactivate account
                      </Button>
                    )
                  ) : (
                    <p className="text-sm text-[#8CA0B3]">
                      This application was rejected. No further actions are
                      available.
                    </p>
                  )}
                </div>
              )}
            </SheetFooter>
          )}
        </SheetContent>
      </Sheet>

      <Toaster position="top-right" richColors />
    </div>
  )
}
