
"use client";

import { CalendarDays, Clock, Pencil, Trash2 } from "lucide-react";

export type ConsultationSlot = {
  _id: string;
  date: string;
  startTime: string;
  endTime: string;
  consultationFeeBDT: number;
  mode: "online" | "in-person";
  status: "available" | "booked" | "cancelled";
};

type SlotTableProps = {
  slots: ConsultationSlot[];
  onEdit: (slot: ConsultationSlot) => void;
  onDelete: (slot: ConsultationSlot) => void;
};

const statusStyles = {
  available: "bg-green-50 text-green-700",
  booked: "bg-blue-50 text-blue-700",
  cancelled: "bg-red-50 text-red-700",
};

export function SlotTable({
  slots,
  onEdit,
  onDelete,
}: SlotTableProps) {
  const formatDate = (date: string) => {
    return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(":");
    const date = new Date();

    date.setHours(Number(hours), Number(minutes));

    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  if (slots.length === 0) {
    return (
      <div className="flex min-h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 bg-white px-4 py-12 text-center">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
          <CalendarDays className="h-6 w-6 text-gray-400" />
        </div>

        <h3 className="text-sm font-semibold text-gray-800">
          No consultation slots found
        </h3>

        <p className="mt-1 max-w-sm text-sm text-gray-500">
          Add a new slot to manage your consultation schedule.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div className="w-full overflow-x-auto">
        <table className="w-full min-w-[750px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Date
              </th>

              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Time Window
              </th>

              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Mode
              </th>

              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Fee
              </th>

              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Status
              </th>

              <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {slots.map((slot) => (
              <tr
                key={slot._id}
                className="transition-colors hover:bg-gray-50/70"
              >
                <td className="whitespace-nowrap px-5 py-4 align-middle font-medium text-gray-800">
                  {formatDate(slot.date)}
                </td>

                <td className="whitespace-nowrap px-5 py-4 align-middle text-gray-600">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 shrink-0 text-gray-400" />
                    <span>
                      {formatTime(slot.startTime)} -{" "}
                      {formatTime(slot.endTime)}
                    </span>
                  </div>
                </td>

                <td className="whitespace-nowrap px-5 py-4 align-middle capitalize text-gray-600">
                  {slot.mode}
                </td>

                <td className="whitespace-nowrap px-5 py-4 align-middle font-medium text-gray-800">
                  ৳{slot.consultationFeeBDT.toLocaleString("en-BD")}
                </td>

                <td className="whitespace-nowrap px-5 py-4 align-middle">
                  <span
                    className={`inline-flex min-h-7 items-center justify-center rounded-full px-3 text-xs font-medium capitalize ${
                      statusStyles[slot.status]
                    }`}
                  >
                    {slot.status}
                  </span>
                </td>

                <td className="whitespace-nowrap px-5 py-4 align-middle">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(slot)}
                      disabled={slot.status === "booked"}
                      title={
                        slot.status === "booked"
                          ? "Booked slots cannot be edited"
                          : "Edit slot"
                      }
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-blue-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onDelete(slot)}
                      disabled={slot.status === "booked"}
                      title={
                        slot.status === "booked"
                          ? "Booked slots cannot be deleted"
                          : "Delete slot"
                      }
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
