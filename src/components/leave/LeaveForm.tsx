"use client";

import { useActionState } from "react";
import { applyLeaveAction, type ActionState } from "@/app/actions";
import { FormMessage, Input, Label, Select, Textarea } from "@/components/ui/FormControls";
import { SubmitButton } from "@/components/ui/SubmitButton";

export function LeaveForm() {
  const [state, action] = useActionState(applyLeaveAction, {} as ActionState);
  return (
    <form action={action} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-3">
        <Label>Leave type<Select name="leave_type" defaultValue="Casual"><option>Casual</option><option>Sick</option><option>Paid</option><option>Unpaid</option></Select></Label>
        <Label>Start date<Input name="start_date" type="date" required /></Label>
        <Label>End date<Input name="end_date" type="date" required /></Label>
      </div>
      <Label>Reason<Textarea name="reason" required placeholder="Briefly explain your leave request" /></Label>
      <FormMessage state={state} />
      <SubmitButton pendingLabel="Submitting…">Submit request</SubmitButton>
    </form>
  );
}
