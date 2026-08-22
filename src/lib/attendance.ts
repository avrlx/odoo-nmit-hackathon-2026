import { today } from "./format";
import type { Attendance } from "./types";

export interface AttendanceResult {
  records: Attendance[];
  error?: string;
}

export function checkIn(records: Attendance[], employeeId: string, now = new Date()): AttendanceResult {
  if (records.some((record) => record.employee_id === employeeId && record.date === today(now))) {
    return { records, error: "You have already checked in today." };
  }
  return { records: [{ id: crypto.randomUUID(), employee_id: employeeId, date: today(now), check_in: now.toISOString(), check_out: null, status: "present" }, ...records] };
}

export function checkOut(records: Attendance[], employeeId: string, now = new Date()): AttendanceResult {
  const active = records.find((record) => record.employee_id === employeeId && record.date === today(now));
  if (!active?.check_in) return { records, error: "Check in before checking out." };
  if (active.check_out) return { records, error: "You have already checked out today." };
  return { records: records.map((record) => record.id === active.id ? { ...record, check_out: now.toISOString() } : record) };
}

export function workingMinutes(record: Attendance | null, now = new Date()) {
  if (!record?.check_in) return 0;
  const end = record.check_out ? new Date(record.check_out) : now;
  return Math.max(0, Math.floor((end.getTime() - new Date(record.check_in).getTime()) / 60000));
}

export function attendanceSummary(records: Attendance[]) {
  const present = records.filter((record) => record.status === "present").length;
  const leave = records.filter((record) => record.status === "leave").length;
  const halfDay = records.filter((record) => record.status === "half_day").length;
  const absent = records.filter((record) => record.status === "absent").length;
  const tracked = present + leave + halfDay + absent;
  return { present, leave, halfDay, absent, percentage: tracked ? Math.round(((present + halfDay * 0.5) / tracked) * 100) : 0 };
}
