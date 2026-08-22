"use client";

import { useActionState } from "react";
import { updateProfileAction, type ActionState } from "@/app/actions";
import { FormMessage, Input, Label, Textarea } from "@/components/ui/FormControls";
import { SubmitButton } from "@/components/ui/SubmitButton";
import type { Profile } from "@/lib/supabase/types";

export function ProfileForm({ profile }: { profile: Profile }) {
  const [state, action] = useActionState(updateProfileAction, {} as ActionState);
  return (
    <form action={action} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Label>Full name<Input value={profile.full_name} disabled /></Label>
        <Label>Employee ID<Input value={profile.employee_id} disabled /></Label>
        <Label>Email<Input value={profile.email} disabled /></Label>
        <Label>Department<Input value={profile.department ?? "Not assigned"} disabled /></Label>
        <Label>Phone<Input name="phone" type="tel" defaultValue={profile.phone ?? ""} placeholder="+91 98765 43210" /></Label>
        <Label>Avatar URL<Input name="avatar_url" type="url" defaultValue={profile.avatar_url ?? ""} placeholder="https://…" /></Label>
      </div>
      <Label>Address<Textarea name="address" defaultValue={profile.address ?? ""} placeholder="Your current address" /></Label>
      <FormMessage state={state} />
      <SubmitButton>Save changes</SubmitButton>
    </form>
  );
}
