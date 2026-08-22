"use client";

import { useState, type FormEvent } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/button";
import { FormMessage, Input, Label } from "@/components/ui/FormControls";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { useDayflow } from "@/components/providers/DayflowProvider";

export default function ChangePasswordPage() {
  const { currentUser } = useDayflow();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pending, setPending] = useState(false);
  const [state, setState] = useState<{ error?: string }>({});
  async function submit(event: FormEvent) {
    event.preventDefault(); setState({});
    if (password !== confirm) return setState({ error: "Passwords do not match." });
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{10,}$/.test(password)) return setState({ error: "Use 10+ characters with upper, lower, number, and symbol." });
    const supabase = getSupabaseBrowserClient(); if (!supabase || !currentUser) return setState({ error: "Your session has expired. Please sign in again." });
    setPending(true);
    const { error } = await supabase.auth.updateUser({ password });
    const { error: profileError } = error
      ? { error: null }
      : await supabase.from("profiles").update({ must_change_password: false }).eq("id", currentUser.id);
    setPending(false);
    if (error || profileError) setState({ error: (error ?? profileError)?.message ?? "Unable to update your password." });
    else { window.location.assign("/employees"); }
  }
  return <AuthShell title="Choose a new password" description="Your temporary password must be replaced before continuing."><form onSubmit={submit} className="space-y-5"><Label>New password<Input type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></Label><Label>Confirm password<Input type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} /></Label><FormMessage state={state} /><Button type="submit" disabled={pending} className="h-12 w-full">{pending ? "Updating…" : "Set password and continue"}</Button></form></AuthShell>;
}
