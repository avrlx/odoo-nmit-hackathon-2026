"use client";

import { useState, type FormEvent } from "react";
import { useDayflow } from "@/components/providers/DayflowProvider";
import { FormMessage, Input, Label, Select } from "@/components/ui/FormControls";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/format";
import type { PaymentStatus, User } from "@/lib/types";

export function PayrollForm({ employees }: { employees: User[] }) {
  const { upsertPayroll } = useDayflow();
  const [state, setState] = useState<{ success?: string }>({});
  const [basic, setBasic] = useState(0);
  const [allowances, setAllowances] = useState(0);
  const [deductions, setDeductions] = useState(0);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    upsertPayroll({ employee_id: String(data.get("employee_id")), month: `${String(data.get("month"))}-01`, basic_salary: basic, allowances, deductions, payment_status: String(data.get("payment_status")) as PaymentStatus });
    setState({ success: "Payroll saved." });
  }
  return <form onSubmit={submit} className="space-y-5"><div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3"><Label>Employee<Select name="employee_id" required defaultValue=""><option value="" disabled>Select employee</option>{employees.map((employee) => <option value={employee.id} key={employee.id}>{employee.full_name} ({employee.employee_id})</option>)}</Select></Label><Label>Month<Input name="month" type="month" required /></Label><Label>Basic salary<Input name="basic_salary" type="number" min="0" required onChange={(event) => setBasic(Number(event.target.value))} /></Label><Label>Allowances<Input name="allowances" type="number" min="0" defaultValue="0" onChange={(event) => setAllowances(Number(event.target.value))} /></Label><Label>Deductions<Input name="deductions" type="number" min="0" defaultValue="0" onChange={(event) => setDeductions(Number(event.target.value))} /></Label><Label>Payment status<Select name="payment_status" defaultValue="pending"><option value="pending">Pending</option><option value="paid">Paid</option></Select></Label></div><div className="rounded-xl bg-indigo-50 p-4"><p className="text-xs font-semibold uppercase text-indigo-500">Calculated net salary</p><p className="mt-1 text-2xl font-bold text-indigo-700">{formatCurrency(basic + allowances - deductions)}</p></div><FormMessage state={state} /><Button type="submit">Save payroll</Button></form>;
}
