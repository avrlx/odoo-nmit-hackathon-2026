"use client";

import { useState, type FormEvent } from "react";
import { FormMessage, Input, Label, Textarea } from "@/components/ui/FormControls";
import { Button } from "@/components/ui/button";
import { useDayflow } from "@/components/providers/DayflowProvider";
import type { User } from "@/lib/types";

export function AdminProfileForm({ profile }: { profile: User }) {
  const { updateProfile } = useDayflow();
  const [state, setState] = useState<{ error?: string; success?: string }>({});
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const fullName = String(data.get("full_name") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const address = String(data.get("address") ?? "").trim();
    const avatarUrl = String(data.get("avatar_url") ?? "").trim();

    if (fullName.length < 2) {
      setState({ error: "Enter your full name." });
      return;
    }

    if (phone && !/^[+()\d\s-]{7,20}$/.test(phone)) {
      setState({ error: "Enter a valid phone number." });
      return;
    }

    if (avatarUrl) {
      try {
        new URL(avatarUrl);
      } catch {
        setState({ error: "Enter a valid profile image URL." });
        return;
      }
    }

    setPending(true);
    const error = await updateProfile({ full_name: fullName, phone, address, avatar_url: avatarUrl });
    setPending(false);
    if (error) return setState({ error });
    setState({ success: "Profile updated successfully." });
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Label>Full name<Input name="full_name" defaultValue={profile.full_name} required /></Label>
        <Label>Email<Input value={profile.email} disabled /></Label>
        <Label>Phone<Input name="phone" type="tel" defaultValue={profile.phone} placeholder="+91 98765 40001" /></Label>
        <Label>Profile image URL<Input name="avatar_url" type="url" defaultValue={profile.avatar_url} placeholder="https://…" /></Label>
      </div>
      <Label>Address<Textarea name="address" defaultValue={profile.address} /></Label>
      <FormMessage state={state} />
      <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save changes"}</Button>
    </form>
  );
}
