export type UserRole = "employee" | "admin";
export type AttendanceStatus = "present" | "absent" | "half_day" | "leave";
export type LeaveStatus = "pending" | "approved" | "rejected";
export type PaymentStatus = "pending" | "paid";

export interface User {
  id: string;
  employee_id: string;
  full_name: string;
  email: string;
  role: UserRole;
  department: string;
  designation: string;
  phone: string;
  address: string;
  joining_date: string;
  avatar_url: string;
  employment_type?: string;
  employment_status?: "Active" | "On leave";
  created_at: string;
}

export interface Attendance {
  id: string;
  employee_id: string;
  date: string;
  check_in: string | null;
  check_out: string | null;
  status: AttendanceStatus;
}

export interface LeaveRequest {
  id: string;
  employee_id: string;
  leave_type: "Casual" | "Sick" | "Paid" | "Unpaid";
  start_date: string;
  end_date: string;
  reason: string;
  status: LeaveStatus;
  admin_comment: string;
  reviewed_by?: string | null;
  created_at: string;
}

export interface Payroll {
  id: string;
  employee_id: string;
  month: string;
  basic_salary: number;
  hra: number;
  allowances: number;
  deductions: number;
  net_salary: number;
  payment_status: PaymentStatus;
}

export interface DayflowState {
  users: User[];
  attendance: Attendance[];
  leaveRequests: LeaveRequest[];
  payroll: Payroll[];
}
