import type { LeaveRequest } from "./types";

export type LeaveInput = Pick<LeaveRequest, "leave_type" | "start_date" | "end_date" | "reason">;

export function leaveDuration(startDate: string, endDate: string) {
  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);
  return Math.floor((end.getTime() - start.getTime()) / 86400000) + 1;
}

export function validateLeave(input: LeaveInput) {
  if (!input.leave_type || !input.start_date || !input.end_date || !input.reason.trim()) return "Complete every leave field.";
  if (leaveDuration(input.start_date, input.end_date) < 1) return "End date cannot be before the start date.";
  return null;
}
