import type { Attendance } from "./types";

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
