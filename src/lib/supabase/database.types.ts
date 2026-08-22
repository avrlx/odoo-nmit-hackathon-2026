export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          employee_id: string;
          login_id: string | null;
          company_id: string | null;
          must_change_password: boolean;
          manager_id: string | null;
          location: string | null;
          full_name: string;
          email: string;
          role: "employee" | "admin";
          department: string | null;
          designation: string | null;
          phone: string | null;
          address: string | null;
          joining_date: string | null;
          employment_type: string;
          avatar_url: string | null;
          status: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          employee_id: string;
          login_id?: string | null;
          company_id?: string | null;
          must_change_password?: boolean;
          manager_id?: string | null;
          location?: string | null;
          full_name: string;
          email: string;
          role?: "employee" | "admin";
          department?: string | null;
          designation?: string | null;
          phone?: string | null;
          address?: string | null;
          joining_date?: string | null;
          employment_type?: string;
          avatar_url?: string | null;
          status?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
        Relationships: [];
      };
      attendance: {
        Row: {
          id: string;
          employee_id: string;
          attendance_date: string;
          check_in: string | null;
          check_out: string | null;
          status: "present" | "absent" | "half_day" | "leave";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          employee_id: string;
          attendance_date: string;
          check_in?: string | null;
          check_out?: string | null;
          status: "present" | "absent" | "half_day" | "leave";
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["attendance"]["Insert"]>;
        Relationships: [];
      };
      leave_requests: {
        Row: {
          id: string;
          employee_id: string;
          leave_type: "Paid Time Off" | "Sick Leave" | "Unpaid Leave";
          start_date: string;
          end_date: string;
          reason: string | null;
          status: "pending" | "approved" | "rejected";
          admin_comment: string | null;
          reviewed_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          employee_id: string;
          leave_type: "Paid Time Off" | "Sick Leave" | "Unpaid Leave";
          start_date: string;
          end_date: string;
          reason?: string | null;
          status?: "pending" | "approved" | "rejected";
          admin_comment?: string | null;
          reviewed_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["leave_requests"]["Insert"]>;
        Relationships: [];
      };
      payroll: {
        Row: {
          id: string;
          employee_id: string;
          payroll_month: string;
          basic_salary: number;
          hra: number;
          allowances: number;
          deductions: number;
          net_salary: number;
          payment_status: "pending" | "paid";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          employee_id: string;
          payroll_month: string;
          basic_salary?: number;
          hra?: number;
          allowances?: number;
          deductions?: number;
          net_salary?: number;
          payment_status?: "pending" | "paid";
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["payroll"]["Insert"]>;
        Relationships: [];
      };
      public_holidays: {
        Row: {
          id: string;
          company_id: string;
          name: string;
          date: string;
          description: string | null;
        };
        Insert: {
          id?: string;
          company_id: string;
          name: string;
          date: string;
          description?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["public_holidays"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      check_in_today: { Args: Record<PropertyKey, never>; Returns: Database["public"]["Tables"]["attendance"]["Row"] };
      check_out_today: { Args: Record<PropertyKey, never>; Returns: Database["public"]["Tables"]["attendance"]["Row"] };
      is_admin: { Args: { user_id?: string }; Returns: boolean };
      get_company_directory: {
        Args: Record<PropertyKey, never>;
        Returns: Array<{
          id: string; employee_id: string; login_id: string; company_id: string;
          full_name: string; email: string; role: "employee" | "admin";
          department: string | null; designation: string | null; joining_date: string | null;
          employment_type: string; avatar_url: string | null; status: string; created_at: string;
          must_change_password: boolean; manager_id: string | null; location: string | null;
          work_status: "Present" | "On Leave" | "Absent";
        }>;
      };
      get_my_leave_balances: {
        Args: Record<PropertyKey, never>;
        Returns: Array<{ name: "Paid Time Off" | "Sick Leave" | "Unpaid Leave"; allocated: number; used: number; available: number }>;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
