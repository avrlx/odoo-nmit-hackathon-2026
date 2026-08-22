"use client";

import { useState, type FormEvent } from "react";
import { useDayflow } from "@/components/providers/DayflowProvider";
import { FormMessage, Input, Label, Select, Textarea } from "@/components/ui/FormControls";
import { Button } from "@/components/ui/button";
import type { User, UserRole } from "@/lib/types";

export function EmployeeEditForm({ employee }: { employee: User }) {
  const { updateEmployee } = useDayflow();
  const [state, setState] = useState<{ error?: string; success?: string }>({});
  const [pending, setPending] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setPending(true);
    const error = await updateEmployee(employee.id, { full_name: String(data.get("full_name")), role: String(data.get("role")) as UserRole, department: String(data.get("department")), designation: String(data.get("designation")), phone: String(data.get("phone")), address: String(data.get("address")), joining_date: String(data.get("joining_date")) });
    setPending(false);
    if (error) return setState({ error });
    setState({ success: "Employee updated successfully." });
  }
  return <form onSubmit={submit} className="space-y-5"><div className="grid gap-5 sm:grid-cols-2"><Label>Full name<Input name="full_name" defaultValue={employee.full_name} required /></Label><Label>Employee ID<Input value={employee.employee_id} disabled /></Label><Label>Email<Input value={employee.email} disabled /></Label><Label>Role<Select name="role" defaultValue={employee.role}><option value="employee">Employee</option><option value="admin">Administrator</option></Select></Label><Label>Department<Input name="department" defaultValue={employee.department} /></Label><Label>Designation<Input name="designation" defaultValue={employee.designation} /></Label><Label>Phone<Input name="phone" defaultValue={employee.phone} /></Label><Label>Joining date<Input name="joining_date" type="date" defaultValue={employee.joining_date} required /></Label></div><Label>Address<Textarea name="address" defaultValue={employee.address} /></Label><FormMessage state={state} /><Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save employee"}</Button></form>;
}
