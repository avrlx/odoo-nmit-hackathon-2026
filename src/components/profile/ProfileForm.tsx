"use client";

import { useState, type FormEvent } from "react";
import { FormMessage, Input, Label, Textarea } from "@/components/ui/FormControls";
import { Button } from "@/components/ui/button";
import { useDayflow } from "@/components/providers/DayflowProvider";
import type { User } from "@/lib/types";

export function ProfileForm({ profile }: { profile: User }) {
  const { updateProfile } = useDayflow();
  const [state, setState] = useState<{ success?: string }>({});
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    updateProfile({ phone: String(data.get("phone") ?? ""), address: String(data.get("address") ?? ""), avatar_url: String(data.get("avatar_url") ?? "") });
    setState({ success: "Profile updated successfully." });
  }
  return <form onSubmit={submit} className="space-y-5"><div className="grid gap-5 sm:grid-cols-2"><Label>Full name<Input value={profile.full_name} disabled /></Label><Label>Employee ID<Input value={profile.employee_id} disabled /></Label><Label>Email<Input value={profile.email} disabled /></Label><Label>Department<Input value={profile.department} disabled /></Label><Label>Phone<Input name="phone" type="tel" defaultValue={profile.phone} /></Label><Label>Avatar URL<Input name="avatar_url" type="url" defaultValue={profile.avatar_url} placeholder="https://…" /></Label></div><Label>Address<Textarea name="address" defaultValue={profile.address} /></Label><FormMessage state={state} /><Button type="submit">Save changes</Button></form>;
}
