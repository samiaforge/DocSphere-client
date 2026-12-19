
"use client";

import { useRef, useState, type FormEvent, type ChangeEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Mail,
  Shield,
  UserRound,
  Camera,
  Loader2,
} from "lucide-react";

import { authClient, useSession } from "@/lib/auth-client";
import { normalizeRole, type UserRole } from "@/lib/auth-role";

function getInitials(name?: string | null, email?: string | null) {
  const source = (name || email || "U").trim();
  const parts = source.split(/[\s@._-]+/).filter(Boolean);

  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

function roleLabel(role: UserRole | null | undefined) {
  if (role === "admin") return "Admin";
  if (role === "operator") return "Doctor / Operator";
  return "Patient (User)";
}

export default function ProfilePage() {
  const { data: session, isPending } = useSession();
  const user = session?.user;

  const [bio, setBio] = useState<string | null>(null);

  const [isSaving, setIsSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<
    "success" | "error" | ""
  >("");

  const [uploadMessage, setUploadMessage] = useState("");
  const [uploadMessageType, setUploadMessageType] = useState<
    "success" | "error" | ""
  >("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const currentBio = bio ?? user?.bio ?? "";
  const currentAvatar = avatarUrl ?? user?.image ?? null;

  // Save Bio
  async function handleSaveBio(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!user || isSaving) return;

    const updatedBio = currentBio.trim();

    setIsSaving(true);
    setMessage("");
    setMessageType("");

    try {
      const result = await authClient.updateUser({
        bio: updatedBio,
      });

      if (result.error) {
        throw new Error(
          result.error.message || "Failed to update bio."
        );
      }

      setBio(updatedBio);
      setMessage("Your bio has been saved successfully.");
      setMessageType("success");
    } catch (error) {
      console.error("Bio update error:", error);

      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );

      setMessageType("error");
    } finally {
      setIsSaving(false);
    }
  }

  // Upload Profile Picture
  async function handleImageUpload(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    setUploadMessage("");
    setUploadMessageType("");

    // Validate image type
    if (!file.type.startsWith("image/")) {
      setUploadMessage("Please select a valid image file.");
      setUploadMessageType("error");
      event.target.value = "";
      return;
    }

    // Validate image size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      setUploadMessage("Image size must be less than 5MB.");
      setUploadMessageType("error");
      event.target.value = "";
      return;
    }

    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

    if (!apiKey) {
      setUploadMessage("ImgBB API key is missing. Please check your environment variables.");
      setUploadMessageType("error");
      event.target.value = "";
      return;
    }

    try {
      setUploading(true);

      const formData = new FormData();
      formData.append("image", file);

      // Upload image to ImgBB
      const response = await fetch(
        `https://api.imgbb.com/1/upload?key=${apiKey}`,
        {
          method: "POST",
          body: formData,
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success || !result.data?.url) {
        throw new Error(
          result.error?.message || "Image upload failed. Please try again."
        );
      }

      const imageUrl: string = result.data.url;

      // Save image URL to Better Auth user profile
      const updateResult = await authClient.updateUser({
        image: imageUrl,
      });

      if (updateResult.error) {
        throw new Error(
          updateResult.error.message || "Failed to update profile picture."
        );
      }

      // Update avatar immediately
      setAvatarUrl(imageUrl);

      setUploadMessage("Profile picture updated successfully.");
      setUploadMessageType("success");
    } catch (error) {
      console.error("Profile picture upload error:", error);

      setUploadMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong during image upload."
      );

      setUploadMessageType("error");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  return (
    <main className="min-h-screen bg-[#F2F6FA] px-4 pb-12 pt-28 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#52718C] transition hover:text-[#173B5B]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>

        <section className="mt-4 overflow-hidden rounded-2xl border border-[#DCE5ED] bg-white shadow-[0_18px_50px_-28px_rgba(23,59,91,0.28)]">
          {/* Profile Header */}
          <div className="relative overflow-hidden bg-gradient-to-r from-[#0f2f49] via-[#173B5B] to-[#1a5a7a] px-6 py-8 sm:px-8">
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(34,211,238,0.28),transparent_55%)]"
            />

            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
              {/* Profile Picture */}
              <div className="relative h-20 w-20 shrink-0">
                {isPending ? (
                  <div className="h-20 w-20 animate-pulse rounded-full bg-white/20" />
                ) : currentAvatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={currentAvatar}
                    alt={user?.name || "User profile"}
                    className="h-20 w-20 rounded-full object-cover ring-4 ring-cyan-300/30 ring-offset-2 ring-offset-[#173B5B]"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white/15 text-xl font-bold text-white ring-4 ring-cyan-300/25 ring-offset-2 ring-offset-[#173B5B]">
                    {getInitials(user?.name, user?.email)}
                  </div>
                )}

                {!isPending && user && (
                  <>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={uploading}
                      className="hidden"
                    />

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                      aria-label="Upload profile picture"
                      title="Upload profile picture"
                      className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#173B5B] bg-white text-[#173B5B] shadow-md transition hover:bg-[#F2F6FA] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {uploading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Camera className="h-4 w-4" />
                      )}
                    </button>
                  </>
                )}
              </div>

              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-100/75">
                  My Profile
                </p>

                <h1 className="mt-2 truncate text-2xl font-bold text-white sm:text-3xl">
                  {isPending
                    ? "Loading profile..."
                    : user?.name || "DocSphere User"}
                </h1>

                <p className="mt-2 text-sm text-cyan-50/80">
                  Manage your DocSphere account information.
                </p>

                {!isPending && user && (
                  <p className="mt-1 text-xs text-cyan-100/70">
                    Click the camera icon to change your profile picture.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Profile Information */}
          <div className="p-6 sm:p-8">
            {!isPending && !user ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                <p className="font-semibold">
                  You are not signed in.
                </p>

                <p className="mt-1">
                  Please sign in to view your profile.
                </p>

                <Link
                  href="/login?next=%2Fprofile"
                  className="mt-3 inline-flex rounded-lg bg-[#173B5B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#102F49]"
                >
                  Go to Login
                </Link>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {/* Full Name */}
                <div className="rounded-xl border border-[#DCE5ED] bg-[#F8FAFC] p-4">
                  <div className="flex items-center gap-2 text-[#173B5B]">
                    <UserRound className="h-4 w-4" />
                    <p className="text-sm font-semibold">
                      Full Name
                    </p>
                  </div>

                  <p className="mt-2 text-sm text-[#52718C]">
                    {isPending
                      ? "Loading..."
                      : user?.name || "Not available"}
                  </p>
                </div>

                {/* Email Address */}
                <div className="rounded-xl border border-[#DCE5ED] bg-[#F8FAFC] p-4">
                  <div className="flex items-center gap-2 text-[#173B5B]">
                    <Mail className="h-4 w-4" />
                    <p className="text-sm font-semibold">
                      Email Address
                    </p>
                  </div>

                  <p className="mt-2 break-all text-sm text-[#52718C]">
                    {isPending
                      ? "Loading..."
                      : user?.email || "Not available"}
                  </p>
                </div>

                {/* Account Role */}
                <div className="rounded-xl border border-[#DCE5ED] bg-[#F8FAFC] p-4 sm:col-span-2">
                  <div className="flex items-center gap-2 text-[#173B5B]">
                    <Shield className="h-4 w-4" />
                    <p className="text-sm font-semibold">
                      Account Role
                    </p>
                  </div>

                  <p className="mt-2 text-sm text-[#52718C]">
                    {isPending
                      ? "Loading..."
                      : roleLabel(normalizeRole(user?.role))}
                  </p>

                  <p className="mt-2 text-xs leading-5 text-[#6B8298]">
                    Role-based access is managed by the system. Doctor
                    access requires application review and Admin approval.
                  </p>
                </div>

                {/* Profile Picture Upload Status */}
                {uploadMessage && (
                  <div
                    role="status"
                    className={`rounded-xl border p-3 text-sm sm:col-span-2 ${
                      uploadMessageType === "success"
                        ? "border-green-200 bg-green-50 text-green-700"
                        : "border-red-200 bg-red-50 text-red-600"
                    }`}
                  >
                    {uploadMessage}
                  </div>
                )}

                {/* Bio / Clinical Note */}
                <form
                  onSubmit={handleSaveBio}
                  className="rounded-xl border border-[#DCE5ED] bg-[#F8FAFC] p-4 sm:col-span-2"
                >
                  <label
                    htmlFor="bio"
                    className="text-sm font-semibold text-[#173B5B]"
                  >
                    Bio / Clinical Note
                  </label>

                  <p className="mt-1 text-xs leading-5 text-[#6B8298]">
                    Write a short description about yourself or your
                    professional background.
                  </p>

                  <textarea
                    id="bio"
                    value={currentBio}
                    onChange={(event) => {
                      setBio(event.target.value);
                      setMessage("");
                      setMessageType("");
                    }}
                    placeholder="Write something about yourself..."
                    rows={5}
                    maxLength={1000}
                    disabled={isPending || isSaving}
                    className="mt-4 w-full resize-y rounded-lg border border-[#DCE5ED] bg-white px-4 py-3 text-sm text-[#173B5B] outline-none transition placeholder:text-[#9AABBA] focus:border-[#52718C] focus:ring-2 focus:ring-[#52718C]/10 disabled:cursor-not-allowed disabled:opacity-60"
                  />

                  <div className="mt-2 flex items-center justify-between gap-3">
                    <p className="text-xs text-[#8295A7]">
                      Maximum 1000 characters
                    </p>

                    <p className="text-xs text-[#8295A7]">
                      {currentBio.length}/1000
                    </p>
                  </div>

                  {message && (
                    <p
                      role="status"
                      className={`mt-3 text-sm ${
                        messageType === "success"
                          ? "text-green-700"
                          : "text-red-600"
                      }`}
                    >
                      {message}
                    </p>
                  )}

                  <div className="mt-4 flex justify-end">
                    <button
                      type="submit"
                      disabled={isPending || isSaving || !user}
                      className="inline-flex items-center justify-center rounded-lg bg-[#08B9D1] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#079DB3] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isSaving ? "Saving..." : "Save Changes"}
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
