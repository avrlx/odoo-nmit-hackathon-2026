"use client";

import { useState, type FormEvent } from "react";
import { useDayflow } from "@/components/providers/DayflowProvider";
import { FormMessage, Input, Label, Select, Textarea } from "@/components/ui/FormControls";
import { Button } from "@/components/ui/button";
import type { LeaveRequest } from "@/lib/types";

export function LeaveForm() {
  const { applyLeave } = useDayflow();
  const [state, setState] = useState<{ error?: string; success?: string }>({});
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const start = String(data.get("start_date"));
    const end = String(data.get("end_date"));
    if (end < start) return setState({ error: "End date cannot be before the start date." });
    applyLeave({ leave_type: String(data.get("leave_type")) as LeaveRequest["leave_type"], start_date: start, end_date: end, reason: String(data.get("reason")) });
    form.reset();
    setState({ success: "Leave request submitted." });
  }
  return <form onSubmit={submit} className="space-y-5"><div className="grid gap-5 sm:grid-cols-3"><Label>Leave type<Select name="leave_type" defaultValue="Casual"><option>Casual</option><option>Sick</option><option>Paid</option><option>Unpaid</option></Select></Label><Label>Start date<Input name="start_date" type="date" required /></Label><Label>End date<Input name="end_date" type="date" required /></Label></div><Label>Reason<Textarea name="reason" required /></Label><FormMessage state={state} /><Button type="submit">Submit request</Button></form>;
}
