import type { Payroll } from "@/lib/types";

const monthAt = (monthsAgo: number) => {
  const date = new Date();
  date.setMonth(date.getMonth() - monthsAgo, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-01`;
};

const salary = (id: string, employeeId: string, monthsAgo: number, basic: number, allowances: number, deductions: number, status: "paid" | "pending" = "paid"): Payroll => ({ id, employee_id: employeeId, month: monthAt(monthsAgo), basic_salary: basic, allowances, deductions, net_salary: basic + allowances - deductions, payment_status: status });

export const payroll: Payroll[] = [
  salary("pay-aviral-0", "usr-aviral", 0, 85000, 12000, 6500, "pending"),
  salary("pay-aviral-1", "usr-aviral", 1, 85000, 12000, 6500),
  salary("pay-aviral-2", "usr-aviral", 2, 85000, 10500, 6200),
  salary("pay-meera-0", "usr-meera", 0, 78000, 9500, 5800, "pending"),
  salary("pay-rohan-0", "usr-rohan", 0, 82000, 11000, 6100, "pending"),
  salary("pay-sara-0", "usr-sara", 0, 92000, 14000, 7200, "pending"),
  salary("pay-kabir-0", "usr-kabir", 0, 70000, 18000, 5400, "pending"),
  salary("pay-nisha-0", "usr-nisha", 0, 76000, 9000, 5900, "pending"),
  salary("pay-arjun-0", "usr-arjun", 0, 105000, 16000, 8200, "pending"),
];
