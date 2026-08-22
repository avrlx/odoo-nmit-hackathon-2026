export type UserRole = "employee" | "admin";
export type AttendanceStatus = "present" | "absent" | "half_day" | "leave";
export type LeaveStatus = "pending" | "approved" | "rejected";
export type PaymentStatus = "pending" | "paid";

export type Profile = {
  id: string;
  employee_id: string;
  full_name: string;
  email: string;
  role: UserRole;
  department: string | null;
  designation: string | null;
  phone: string | null;
  address: string | null;
  joining_date: string | null;
  avatar_url: string | null;
  created_at: string;
};

export type Attendance = {
  id: string;
  employee_id: string;
  date: string;
  check_in: string | null;
  check_out: string | null;
  status: AttendanceStatus;
};

export type LeaveRequest = {
  id: string;
  employee_id: string;
  leave_type: "Casual" | "Sick" | "Paid" | "Unpaid";
  start_date: string;
  end_date: string;
  reason: string;
  status: LeaveStatus;
  admin_comment: string | null;
  created_at: string;
};

export type Payroll = {
  id: string;
  employee_id: string;
  month: string;
  basic_salary: number;
  allowances: number;
  deductions: number;
  net_salary: number;
  payment_status: PaymentStatus;
};

type RowTable<Row extends Record<string, unknown>, Insert extends Record<string, unknown>, Update extends Record<string, unknown> = Partial<Insert>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      profiles: RowTable<Profile, Omit<Profile, "created_at"> & { created_at?: string }, Partial<Omit<Profile, "id" | "employee_id" | "email" | "created_at">>>;
      attendance: RowTable<Attendance, Omit<Attendance, "id"> & { id?: string }, Partial<Omit<Attendance, "id">>>;
      leave_requests: RowTable<LeaveRequest, Omit<LeaveRequest, "id" | "created_at" | "status" | "admin_comment"> & { id?: string; created_at?: string; status?: LeaveStatus; admin_comment?: string | null }, Partial<Omit<LeaveRequest, "id" | "employee_id" | "created_at">>>;
      payroll: RowTable<Payroll, Omit<Payroll, "id" | "net_salary"> & { id?: string }, Partial<Omit<Payroll, "id" | "net_salary">>>;
    };
    Views: Record<string, never>;
    Functions: {
      attendance_check_in: { Args: never; Returns: Attendance };
      attendance_check_out: { Args: never; Returns: Attendance };
      admin_update_employee: {
        Args: { target_id: string; new_full_name: string; new_department: string; new_designation: string; new_phone: string; new_address: string; new_joining_date: string; new_role: UserRole };
        Returns: Profile;
      };
    };
    Enums: {
      user_role: UserRole;
      attendance_status: AttendanceStatus;
      leave_status: LeaveStatus;
      payment_status: PaymentStatus;
    };
    CompositeTypes: Record<string, never>;
  };
};
