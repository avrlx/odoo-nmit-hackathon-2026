"use client";

import { useState, type FormEvent } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ProtectedRoute, useDayflow } from "@/components/providers/DayflowProvider";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FormMessage, Input, Label, Select } from "@/components/ui/FormControls";

const initial = { firstName: "", lastName: "", email: "", phone: "", department: "", designation: "", managerId: "", location: "", joiningDate: "", employmentType: "Full Time" };
export default function NewEmployeePage() {
  const { currentUser, state: dayflow } = useDayflow();
  const [values, setValues] = useState(initial); const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ error?: string; success?: string }>({});
  const [credentials, setCredentials] = useState<{ loginId: string; temporaryPassword: string } | null>(null);
  const set = (field: keyof typeof initial, value: string) => setValues((old) => ({ ...old, [field]: value }));
  async function submit(event: FormEvent) { event.preventDefault(); setPending(true); setMessage({});
    const response = await fetch("/api/admin/employees", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(values) }); const result = await response.json(); setPending(false);
    if (!response.ok) setMessage({ error: result.error ?? "Unable to create employee." }); else { setCredentials(result); setValues(initial); setMessage({ success: "Employee created. Copy these credentials now; the password will not be shown again." }); }
  }
  if (!currentUser) return <ProtectedRoute role="admin"><span /></ProtectedRoute>;
  return <ProtectedRoute role="admin"><DashboardLayout role="admin" title="New Employee" userName={currentUser.full_name}><div className="mx-auto max-w-4xl"><h1 className="text-3xl font-bold">Create employee</h1><p className="mt-2 text-sm text-slate-500">The employee receives a generated Login ID and one-time temporary password.</p>
    <Card className="mt-6 p-5 sm:p-7"><form onSubmit={submit} className="grid gap-5 sm:grid-cols-2"><Label>First name<Input required value={values.firstName} onChange={(e) => set("firstName", e.target.value)} /></Label><Label>Last name<Input required value={values.lastName} onChange={(e) => set("lastName", e.target.value)} /></Label><Label>Work email<Input type="email" required value={values.email} onChange={(e) => set("email", e.target.value)} /></Label><Label>Phone<Input type="tel" value={values.phone} onChange={(e) => set("phone", e.target.value)} /></Label><Label>Department<Input value={values.department} onChange={(e) => set("department", e.target.value)} /></Label><Label>Designation / job position<Input value={values.designation} onChange={(e) => set("designation", e.target.value)} /></Label><Label>Manager<Select value={values.managerId} onChange={(e) => set("managerId", e.target.value)}><option value="">No manager</option>{dayflow.users.map((user) => <option key={user.id} value={user.id}>{user.full_name}</option>)}</Select></Label><Label>Location<Input value={values.location} onChange={(e) => set("location", e.target.value)} /></Label><Label>Date of joining<Input type="date" required value={values.joiningDate} onChange={(e) => set("joiningDate", e.target.value)} /></Label><Label>Employment type<Select value={values.employmentType} onChange={(e) => set("employmentType", e.target.value)}><option>Full Time</option><option>Part Time</option><option>Contract</option><option>Intern</option></Select></Label><div className="sm:col-span-2"><FormMessage state={message} />{credentials && <div className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-100"><p><strong>Login ID:</strong> <code>{credentials.loginId}</code></p><p className="mt-2 break-all"><strong>Temporary password:</strong> <code>{credentials.temporaryPassword}</code></p></div>}</div><div className="sm:col-span-2"><Button type="submit" disabled={pending}>{pending ? "Creating…" : "Create employee"}</Button></div></form></Card></div></DashboardLayout></ProtectedRoute>;
}
