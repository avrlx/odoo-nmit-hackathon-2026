"use client";

import { useState, type FormEvent } from "react";
import { useDayflow } from "@/components/providers/DayflowProvider";
import { FormMessage, Input, Label, Select, Textarea } from "@/components/ui/FormControls";
import { Button } from "@/components/ui/button";
import type { LeaveRequest } from "@/lib/types";
import { validateLeave } from "@/lib/leave";

export function LeaveForm({ onSubmitted }: { onSubmitted?: () => void }) {
  const { applyLeave } = useDayflow();
  const [state, setState] = useState<{ error?: string; success?: string }>({});
  const [pending, setPending] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const input = { leave_type: String(data.get("leave_type")) as LeaveRequest["leave_type"], start_date: String(data.get("start_date")), end_date: String(data.get("end_date")), reason: String(data.get("reason")) };
    const error = validateLeave(input);
    if (error) return setState({ error });
    setPending(true);
    const databaseError = await applyLeave(input);
    setPending(false);
    if (databaseError) return setState({ error: databaseError });
    form.reset();
    setState({ success: "Leave request submitted." });
    window.setTimeout(() => onSubmitted?.(), 450);
  }
  return <form onSubmit={submit} className="space-y-5"><Label>Leave type<Select name="leave_type" defaultValue="Casual"><option value="Casual">Casual Leave</option><option value="Sick">Sick Leave</option><option value="Paid">Paid Leave</option><option value="Unpaid">Unpaid Leave</option></Select></Label><div className="grid gap-5 sm:grid-cols-2"><Label>Start date<Input name="start_date" type="date" required /></Label><Label>End date<Input name="end_date" type="date" required /></Label></div><Label>Reason<Textarea name="reason" required placeholder="Tell your manager what this time is for" /></Label><FormMessage state={state} /><Button type="submit" disabled={pending} className="w-full">{pending ? "Submitting…" : "Submit request"}</Button></form>;
}
