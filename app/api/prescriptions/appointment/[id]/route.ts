import { headers } from "next/headers";
import { ObjectId, type Db } from "mongodb";

import { auth, db as authDb } from "@/lib/auth";

export const dynamic = "force-dynamic";

type ConsultationProgressStatus = "pending" | "in-progress" | "completed";
type AppointmentStatus = ConsultationProgressStatus | "cancelled";

type ConsultationSavePayload = {
  appointmentStatus: ConsultationProgressStatus;
  attendanceMarked: boolean;
  diagnosis: string;
  medicineName: string;
  dosage: string;
  frequency: string;
  duration: string;
  advice?: string;
};

type DoctorDoc = {
  _id: ObjectId;
  userId: ObjectId | string;
  applicationStatus?: string;
  accountStatus?: string;
};

type AppointmentDoc = {
  _id: ObjectId;
  doctorId: ObjectId;
  patientUserId: ObjectId;
  status: AppointmentStatus;
  paymentStatus?: "unpaid" | "paid" | "refunded";
};

type PrescriptionDoc = {
  _id: ObjectId;
  appointmentId: ObjectId;
  doctorId: ObjectId;
  patientUserId: ObjectId;
  diagnosis: string;
  medicineName: string;
  dosage: string;
  frequency: string;
  duration: string;
  advice?: string;
  issuedAt: Date;
  createdAt: Date;
  updatedAt: Date;
};

class ConsultationError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly errors?: string[],
  ) {
    super(message);
  }
}

const CONSULTATION_PROGRESS_STATUSES = new Set<string>([
  "pending",
  "in-progress",
  "completed",
]);

const ALLOWED_FIELDS = new Set([
  "appointmentStatus",
  "attendanceMarked",
  "diagnosis",
  "medicineName",
  "dosage",
  "frequency",
  "duration",
  "advice",
]);

const OPERATOR_STATUS_TRANSITIONS: Record<AppointmentStatus, AppointmentStatus[]> = {
  pending: ["in-progress"],
  "in-progress": ["completed"],
  completed: [],
  cancelled: [],
};

const ROLE_PRIORITY: Record<string, number> = {
  user: 0,
  operator: 1,
  admin: 2,
};

const OBJECT_ID_PATTERN = /^[0-9a-fA-F]{24}$/;
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const extractRole = (value: unknown): string | null => {
  const candidates: string[] = [];
  if (typeof value === "string") {
    candidates.push(...value.split(","));
  } else if (Array.isArray(value)) {
    for (const item of value) {
      if (typeof item === "string") candidates.push(...item.split(","));
    }
  }

  let highest: string | null = null;
  for (const candidate of candidates) {
    const role = candidate.trim().toLowerCase();
    if (!(role in ROLE_PRIORITY)) continue;
    if (!highest || ROLE_PRIORITY[role] > ROLE_PRIORITY[highest]) {
      highest = role;
    }
  }
  return highest;
};

const reqStr = (
  value: unknown,
  field: string,
  max: number,
  errors: string[],
): string | undefined => {
  if (typeof value !== "string") {
    errors.push(`Field '${field}' must be a string.`);
    return undefined;
  }
  const trimmed = value.trim();
  if (!trimmed) {
    errors.push(`Field '${field}' is required.`);
    return undefined;
  }
  if (trimmed.length > max) {
    errors.push(`Field '${field}' must be at most ${max} characters.`);
    return undefined;
  }
  return trimmed;
};

const optStr = (
  value: unknown,
  field: string,
  max: number,
  errors: string[],
): string | undefined => {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value !== "string") {
    errors.push(`Field '${field}' must be a string.`);
    return undefined;
  }
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  if (trimmed.length > max) {
    errors.push(`Field '${field}' must be at most ${max} characters.`);
    return undefined;
  }
  return trimmed;
};

const parsePayload = (input: unknown): ConsultationSavePayload => {
  const errors: string[] = [];
  if (!isRecord(input)) {
    throw new ConsultationError(400, "Invalid consultation payload.", [
      "Request body must be a JSON object.",
    ]);
  }

  for (const key of Object.keys(input)) {
    if (!ALLOWED_FIELDS.has(key)) errors.push(`Field '${key}' is not allowed.`);
  }

  let appointmentStatus: ConsultationProgressStatus | undefined;
  if (
    typeof input.appointmentStatus !== "string" ||
    !CONSULTATION_PROGRESS_STATUSES.has(input.appointmentStatus)
  ) {
    errors.push(
      `Field 'appointmentStatus' must be one of: ${Array.from(CONSULTATION_PROGRESS_STATUSES).join(", ")}.`,
    );
  } else {
    appointmentStatus = input.appointmentStatus as ConsultationProgressStatus;
  }

  if (typeof input.attendanceMarked !== "boolean") {
    errors.push("Field 'attendanceMarked' must be a boolean.");
  }

  const diagnosis = reqStr(input.diagnosis, "diagnosis", 500, errors);
  const medicineName = reqStr(input.medicineName, "medicineName", 200, errors);
  const dosage = reqStr(input.dosage, "dosage", 200, errors);
  const frequency = reqStr(input.frequency, "frequency", 200, errors);
  const duration = reqStr(input.duration, "duration", 200, errors);
  const advice = optStr(input.advice, "advice", 2000, errors);

  if (
    errors.length > 0 ||
    !appointmentStatus ||
    !diagnosis ||
    !medicineName ||
    !dosage ||
    !frequency ||
    !duration
  ) {
    throw new ConsultationError(400, "Invalid consultation payload.", errors);
  }

  return {
    appointmentStatus,
    attendanceMarked: input.attendanceMarked as boolean,
    diagnosis,
    medicineName,
    dosage,
    frequency,
    duration,
    ...(advice ? { advice } : {}),
  };
};

const isDuplicateKeyError = (error: unknown): boolean =>
  typeof error === "object" &&
  error !== null &&
  "code" in error &&
  (error as { code?: unknown }).code === 11000;

const saveConsultation = async (
  db: Db,
  userId: ObjectId,
  appointmentId: ObjectId,
  payload: ConsultationSavePayload,
) => {
  // Derive the doctor profile from the authenticated session only.
  const doctor = await db.collection<DoctorDoc>("doctor_profiles").findOne(
    { userId: { $in: [userId, userId.toHexString()] } },
    { projection: { _id: 1, userId: 1, applicationStatus: 1, accountStatus: 1 } },
  );
  if (!doctor) throw new ConsultationError(404, "Doctor profile not found.");
  if (
    doctor.applicationStatus !== "approved" ||
    doctor.accountStatus !== "active"
  ) {
    throw new ConsultationError(
      403,
      "Only approved, active doctor accounts can manage appointments.",
    );
  }

  const appointments = db.collection<AppointmentDoc>("appointments");
  const prescriptions = db.collection<PrescriptionDoc>("prescriptions");

  const appointment = await appointments.findOne({
    _id: appointmentId,
    doctorId: doctor._id,
  });
  if (!appointment) throw new ConsultationError(404, "Appointment not found.");
  if (appointment.status === "cancelled") {
    throw new ConsultationError(
      409,
      "Cancelled appointments cannot be consulted.",
    );
  }

  const nextStatus = payload.appointmentStatus;
  if (nextStatus !== appointment.status) {
    const allowed = OPERATOR_STATUS_TRANSITIONS[appointment.status] ?? [];
    if (!allowed.includes(nextStatus)) {
      throw new ConsultationError(
        409,
        `Cannot change appointment status from '${appointment.status}' to '${nextStatus}'.`,
      );
    }
    if (
      (appointment.paymentStatus ?? "unpaid") !== "paid" &&
      (nextStatus === "in-progress" || nextStatus === "completed")
    ) {
      throw new ConsultationError(
        409,
        "Unpaid appointments cannot be moved to in-progress or completed.",
      );
    }
  }

  // Ensure duplicate prevention even before the Express bootstrap runs.
  await prescriptions.createIndex(
    { appointmentId: 1 },
    { unique: true, name: "uniq_prescriptions_appointmentId" },
  );

  const now = new Date();
  const mutableFields = {
    diagnosis: payload.diagnosis,
    medicineName: payload.medicineName,
    dosage: payload.dosage,
    frequency: payload.frequency,
    duration: payload.duration,
    advice: payload.advice ?? "",
    updatedAt: now,
  };

  const upsertPrescription = () =>
    prescriptions.updateOne(
      { appointmentId: appointment._id },
      {
        $setOnInsert: {
          appointmentId: appointment._id,
          doctorId: appointment.doctorId,
          patientUserId: appointment.patientUserId,
          issuedAt: now,
          createdAt: now,
        },
        $set: mutableFields,
      },
      { upsert: true },
    );

  try {
    await upsertPrescription();
  } catch (error) {
    // A concurrent submit won the unique index race; update the winner instead.
    if (!isDuplicateKeyError(error)) throw error;
    await upsertPrescription();
  }

  const prescriptionDoc = await prescriptions.findOne({
    appointmentId: appointment._id,
  });
  if (!prescriptionDoc) {
    throw new ConsultationError(500, "Prescription could not be saved.");
  }

  const appointmentUpdate: Record<string, unknown> = {
    attendanceMarked: payload.attendanceMarked,
    consultationNotes: payload.advice ?? "",
    diagnosis: payload.diagnosis,
    updatedAt: now,
  };
  if (nextStatus !== appointment.status) {
    appointmentUpdate.status = nextStatus;
  }

  const updatedAppointment = await appointments.findOneAndUpdate(
    { _id: appointment._id, doctorId: doctor._id, status: appointment.status },
    { $set: appointmentUpdate },
    { returnDocument: "after" },
  );

  let finalStatus: AppointmentStatus = nextStatus;
  if (!updatedAppointment) {
    const fresh = await appointments.findOne({
      _id: appointment._id,
      doctorId: doctor._id,
    });
    if (!fresh) throw new ConsultationError(404, "Appointment not found.");
    finalStatus = fresh.status;
    if (nextStatus !== appointment.status && fresh.status !== nextStatus) {
      throw new ConsultationError(
        409,
        "Appointment status was changed by another request. Please refresh and try again.",
      );
    }
  } else {
    finalStatus = updatedAppointment.status;
  }

  return {
    appointmentStatus: finalStatus,
    prescription: {
      _id: prescriptionDoc._id.toString(),
      appointmentId: prescriptionDoc.appointmentId.toString(),
      doctorId: prescriptionDoc.doctorId.toString(),
      patientUserId: prescriptionDoc.patientUserId.toString(),
      diagnosis: prescriptionDoc.diagnosis,
      medicineName: prescriptionDoc.medicineName,
      dosage: prescriptionDoc.dosage,
      frequency: prescriptionDoc.frequency,
      duration: prescriptionDoc.duration,
      ...(prescriptionDoc.advice ? { advice: prescriptionDoc.advice } : {}),
      issuedAt: prescriptionDoc.issuedAt,
      createdAt: prescriptionDoc.createdAt,
      updatedAt: prescriptionDoc.updatedAt,
    },
  };
};

const handleError = (error: unknown) => {
  if (error instanceof ConsultationError) {
    return Response.json(
      {
        success: false,
        message: error.message,
        ...(error.errors ? { errors: error.errors } : {}),
      },
      { status: error.status },
    );
  }

  console.error("Failed to save consultation:", error);
  return Response.json(
    { success: false, message: "Failed to save consultation. Please try again." },
    { status: 500 },
  );
};

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) {
      throw new ConsultationError(401, "Authentication required.");
    }
    if (extractRole(session.user.role) !== "operator") {
      throw new ConsultationError(403, "Only doctors can save consultations.");
    }

    const { id } = await params;
    if (typeof id !== "string" || !OBJECT_ID_PATTERN.test(id)) {
      throw new ConsultationError(400, "Invalid appointment id.");
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      throw new ConsultationError(400, "Invalid consultation payload.", [
        "Request body must be valid JSON.",
      ]);
    }

    const payload = parsePayload(body);
    const data = await saveConsultation(
      authDb,
      new ObjectId(session.user.id),
      new ObjectId(id),
      payload,
    );

    return Response.json({
      success: true,
      message: "Consultation saved and prescription issued.",
      data,
    });
  } catch (error) {
    return handleError(error);
  }
}
