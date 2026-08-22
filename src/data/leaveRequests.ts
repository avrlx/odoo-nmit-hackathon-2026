import type { LeaveRequest } from "@/lib/types";

const dateAt = (daysFromToday: number) => {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

export const leaveRequests: LeaveRequest[] = [
  { id: "leave-001", employee_id: "usr-aviral", leave_type: "Sick", start_date: dateAt(-12), end_date: dateAt(-11), reason: "Recovering from seasonal flu", status: "approved", admin_comment: "Take care and recover well.", created_at: new Date(Date.now() - 14 * 86400000).toISOString() },
  { id: "leave-002", employee_id: "usr-aviral", leave_type: "Casual", start_date: dateAt(6), end_date: dateAt(6), reason: "Personal appointment", status: "pending", admin_comment: "", created_at: new Date(Date.now() - 86400000).toISOString() },
  { id: "leave-003", employee_id: "usr-meera", leave_type: "Paid", start_date: dateAt(8), end_date: dateAt(10), reason: "Family celebration out of town", status: "pending", admin_comment: "", created_at: new Date(Date.now() - 7200000).toISOString() },
  { id: "leave-004", employee_id: "usr-rohan", leave_type: "Casual", start_date: dateAt(3), end_date: dateAt(4), reason: "Moving to a new apartment", status: "pending", admin_comment: "", created_at: new Date(Date.now() - 14400000).toISOString() },
  { id: "leave-005", employee_id: "usr-arjun", leave_type: "Paid", start_date: dateAt(0), end_date: dateAt(1), reason: "Planned annual leave", status: "approved", admin_comment: "Approved. Enjoy your break.", created_at: new Date(Date.now() - 5 * 86400000).toISOString() },
  { id: "leave-006", employee_id: "usr-sara", leave_type: "Unpaid", start_date: dateAt(12), end_date: dateAt(14), reason: "Personal travel", status: "rejected", admin_comment: "Campaign launch coverage is required.", created_at: new Date(Date.now() - 3 * 86400000).toISOString() },
];
