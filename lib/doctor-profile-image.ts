"use client";

import { useEffect, useSyncExternalStore } from "react";

import { fetchMyDoctorProfile, isAbortError } from "@/lib/doctor-profile";

/**
 * Shared doctor/operator avatar sourced from `doctor_profiles.profileImagePath`.
 * Better Auth's `user.image` remains the avatar source for patient/admin accounts.
 */
let currentUserId: string | null = null;
let currentImage: string | null = null;
let publishVersion = 0;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return currentImage;
}

function getServerSnapshot() {
  return null;
}

function publishImage(image: string | null) {
  if (currentImage === image) return;
  currentImage = image;
  listeners.forEach((listener) => listener());
}

/** Publishes a newly uploaded/saved doctor image immediately to session headers. */
export function setDoctorProfileImage(image: string | null) {
  publishVersion += 1;
  publishImage(image);
}

/** Loads the operator's `profileImagePath` for header/session avatars. */
export function useDoctorProfileImage(
  isOperator: boolean,
  userId?: string | null,
) {
  const image = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    if (!isOperator || !userId) {
      currentUserId = null;
      publishImage(null);
      return;
    }

    if (currentUserId !== userId) {
      currentUserId = userId;
      publishImage(null);
    }

    const requestVersion = publishVersion;
    const controller = new AbortController();

    fetchMyDoctorProfile(controller.signal)
      .then((result) => {
        if (
          !controller.signal.aborted &&
          currentUserId === userId &&
          publishVersion === requestVersion
        ) {
          publishImage(result.data.profileImagePath ?? null);
        }
      })
      .catch((error) => {
        if (
          !isAbortError(error) &&
          currentUserId === userId &&
          publishVersion === requestVersion
        ) {
          publishImage(null);
        }
      });

    return () => controller.abort();
  }, [isOperator, userId]);

  return image;
}
