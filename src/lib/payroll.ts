import type { PaymentStatus, Payroll } from "./types";

export interface PayrollInput {
  employee_id: string;
  month: string;
  basic_salary: number;
  allowances: number;
  deductions: number;
  payment_status: PaymentStatus;
}

export function netSalary(input: Pick<PayrollInput, "basic_salary" | "allowances" | "deductions">) {
  return input.basic_salary + input.allowances - input.deductions;
}

export function upsertPayroll(records: Payroll[], input: PayrollInput) {
  const existing = records.find((record) => record.employee_id === input.employee_id && record.month === input.month);
  const record: Payroll = { ...input, id: existing?.id ?? crypto.randomUUID(), net_salary: netSalary(input) };
  return existing ? records.map((item) => item.id === existing.id ? record : item) : [record, ...records];
}
