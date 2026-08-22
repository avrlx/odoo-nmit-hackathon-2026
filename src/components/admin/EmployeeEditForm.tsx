"use client";

import { useActionState } from "react";
import { adminUpdateEmployeeAction, type ActionState } from "@/app/actions";
import { FormMessage, Input, Label, Select, Textarea } from "@/components/ui/FormControls";
import { SubmitButton } from "@/components/ui/SubmitButton";
import type { Profile } from "@/lib/supabase/types";

export function EmployeeEditForm({ employee }: { employee: Profile }) {
  const [state, action] = useActionState(adminUpdateEmployeeAction, {} as ActionState);
  return <form action={action} className="space-y-5"><input type="hidden" name="target_id" value={employee.id} /><div className="grid gap-5 sm:grid-cols-2"><Label>Full name<Input name="full_name" defaultValue={employee.full_name} required /></Label><Label>Employee ID<Input value={employee.employee_id} disabled /></Label><Label>Email<Input value={employee.email} disabled /></Label><Label>Role<Select name="role" defaultValue={employee.role}><option value="employee">Employee</option><option value="admin">Administrator</option></Select></Label><Label>Department<Input name="department" defaultValue={employee.department ?? ""} /></Label><Label>Designation<Input name="designation" defaultValue={employee.designation ?? ""} /></Label><Label>Phone<Input name="phone" defaultValue={employee.phone ?? ""} /></Label><Label>Joining date<Input name="joining_date" type="date" defaultValue={employee.joining_date ?? ""} required /></Label></div><Label>Address<Textarea name="address" defaultValue={employee.address ?? ""} /></Label><FormMessage state={state} /><SubmitButton>Save employee</SubmitButton></form>;
}
