import type { PaymentStatus, Payroll } from "./types";

export interface PayrollInput {
  employee_id: string;
  month: string;
  basic_salary: number;
  hra: number;
  allowances: number;
  deductions: number;
  payment_status: PaymentStatus;
}

export function netSalary(input: Pick<PayrollInput, "basic_salary" | "hra" | "allowances" | "deductions">) {
  return input.basic_salary + input.hra + input.allowances - input.deductions;
}
