import { headers } from "next/headers";
import { ObjectId, type Db } from "mongodb";

import { auth, db as authDb } from "@/lib/auth";

export const dynamic = "force-dynamic";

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

type DoctorDoc = {
  _id: ObjectId;
  userId: ObjectId | string;
  specialtyTitle: string;
  department: string;
  clinicAffiliation?: string;
};

type AppointmentDoc = {
  _id: ObjectId;
  date: string;
  startTime: string;
  endTime: string;
  mode: "online" | "in-person";
};

type UserDoc = {
  _id: ObjectId | string;
  name?: unknown;
};

const listPatientPrescriptions = async (
  db: Db,
  patientUserId: ObjectId,
) => {
  const list = await db
    .collection<PrescriptionDoc>("prescriptions")
    .find({ patientUserId })
    .sort({ issuedAt: -1, _id: -1 })
    .toArray();

  if (list.length === 0) return [];

  const doctorIds = Array.from(
    new Map(list.map((p) => [p.doctorId.toString(), p.doctorId])).values(),
  );
  const appointmentIds = Array.from(
    new Map(list.map((p) => [p.appointmentId.toString(), p.appointmentId])).values(),
  );

  const doctors = await db
    .collection<DoctorDoc>("doctor_profiles")
    .find(
      { _id: { $in: doctorIds } },
      { projection: { _id: 1, userId: 1, specialtyTitle: 1, department: 1, clinicAffiliation: 1 } },
    )
    .toArray();

  const userIds = doctors.map((d) => d.userId);
  const idMatchers: Array<ObjectId | string> = userIds.flatMap((id) => [
    id,
    id instanceof ObjectId ? id.toHexString() : String(id),
  ]);
  const users = idMatchers.length
    ? await db
        .collection<UserDoc>("user")
        .find({ _id: { $in: idMatchers } }, { projection: { _id: 1, name: 1 } })
        .toArray()
    : [];
  const nameByUserId = new Map(
    users.map((u) => [u._id.toString(), typeof u.name === "string" ? u.name : null]),
  );
  const doctorById = new Map(
    doctors.map((d) => [
      d._id.toString(),
      {
        name: nameByUserId.get(d.userId.toString()) ?? null,
        specialtyTitle: d.specialtyTitle,
        department: d.department,
        clinicAffiliation:
          typeof d.clinicAffiliation === "string" ? d.clinicAffiliation : null,
      },
    ]),
  );

  const appointments = await db
    .collection<AppointmentDoc>("appointments")
    .find(
      { _id: { $in: appointmentIds } },
      { projection: { _id: 1, date: 1, startTime: 1, endTime: 1, mode: 1 } },
    )
    .toArray();
  const appointmentById = new Map(
    appointments.map((a) => [
      a._id.toString(),
      { date: a.date, startTime: a.startTime, endTime: a.endTime, mode: a.mode },
    ]),
  );

  return list.map((p) => ({
    _id: p._id.toString(),
    appointmentId: p.appointmentId.toString(),
    doctorId: p.doctorId.toString(),
    patientUserId: p.patientUserId.toString(),
    diagnosis: p.diagnosis,
    medicineName: p.medicineName,
    dosage: p.dosage,
    frequency: p.frequency,
    duration: p.duration,
    ...(p.advice ? { advice: p.advice } : {}),
    issuedAt: p.issuedAt,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
    doctor: doctorById.get(p.doctorId.toString()) ?? null,
    appointment: appointmentById.get(p.appointmentId.toString()) ?? null,
  }));
};

export async function GET() {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) {
      return Response.json(
        { success: false, message: "Authentication required." },
        { status: 401 },
      );
    }

    if (session.user.role !== "user") {
      return Response.json(
        { success: false, message: "Only patients can view their prescriptions." },
        { status: 403 },
      );
    }

    const data = await listPatientPrescriptions(
      authDb,
      new ObjectId(session.user.id),
    );

    return Response.json({
      success: true,
      message: "Prescriptions fetched successfully.",
      data,
    });
  } catch (error) {
    console.error("Failed to load prescriptions:", error);
    return Response.json(
      { success: false, message: "Failed to load prescriptions." },
      { status: 500 },
    );
  }
}
