"use client";

import { useActionState, useState } from "react";
import { upsertPayrollAction, type ActionState } from "@/app/actions";
import { FormMessage, Input, Label, Select } from "@/components/ui/FormControls";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { formatCurrency } from "@/lib/format";
import type { Profile } from "@/lib/supabase/types";

export function PayrollForm({ employees }: { employees: Profile[] }) {
  const [state, action] = useActionState(upsertPayrollAction, {} as ActionState);
  const [basic, setBasic] = useState(0);
  const [allowances, setAllowances] = useState(0);
  const [deductions, setDeductions] = useState(0);
  return <form action={action} className="space-y-5"><div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3"><Label>Employee<Select name="employee_id" required defaultValue=""><option value="" disabled>Select employee</option>{employees.map((employee) => <option value={employee.id} key={employee.id}>{employee.full_name} ({employee.employee_id})</option>)}</Select></Label><Label>Month<Input name="month" type="month" required /></Label><Label>Basic salary<Input name="basic_salary" type="number" min="0" step="0.01" required onChange={(event) => setBasic(Number(event.target.value))} /></Label><Label>Allowances<Input name="allowances" type="number" min="0" step="0.01" defaultValue="0" onChange={(event) => setAllowances(Number(event.target.value))} /></Label><Label>Deductions<Input name="deductions" type="number" min="0" step="0.01" defaultValue="0" onChange={(event) => setDeductions(Number(event.target.value))} /></Label><Label>Payment status<Select name="payment_status" defaultValue="pending"><option value="pending">Pending</option><option value="paid">Paid</option></Select></Label></div><div className="rounded-xl bg-purple-50 p-4"><p className="text-xs font-semibold uppercase tracking-wider text-purple-500">Calculated net salary</p><p className="mt-1 text-2xl font-bold text-purple-700">{formatCurrency(basic + allowances - deductions)}</p></div><FormMessage state={state} /><SubmitButton>Save payroll</SubmitButton></form>;
}
