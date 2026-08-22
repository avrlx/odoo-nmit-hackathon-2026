"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/button";
import { FormMessage, Input, Label } from "@/components/ui/FormControls";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState(""); const [confirm, setConfirm] = useState("");
  const [pending, setPending] = useState(false); const [state, setState] = useState<{ error?: string }>({});
  async function submit(event: FormEvent) {
    event.preventDefault(); setState({});
    if (password !== confirm) return setState({ error: "Passwords do not match." });
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{10,}$/.test(password)) return setState({ error: "Use 10+ characters with uppercase, lowercase, number, and symbol." });
    const supabase = getSupabaseBrowserClient(); if (!supabase) return setState({ error: "Password recovery is not configured." });
    setPending(true);
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) { setPending(false); return setState({ error: "This recovery link is invalid or expired. Request a new one." }); }
    const { error } = await supabase.auth.updateUser({ password });
    const { error: profileError } = error
      ? { error: null }
      : await supabase.from("profiles").update({ must_change_password: false }).eq("id", auth.user.id);
    if (error || profileError) { setPending(false); setState({ error: (error ?? profileError)?.message ?? "Unable to update your password." }); return; }
    await supabase.auth.signOut();
    router.replace("/login?reset=success");
  }
  return <AuthShell title="Choose a new password" description="Create a strong password for your StaffGrid account."><form onSubmit={submit} className="space-y-5"><Label>New password<Input type="password" autoComplete="new-password" required value={password} onChange={(event) => setPassword(event.target.value)} /></Label><Label>Confirm password<Input type="password" autoComplete="new-password" required value={confirm} onChange={(event) => setConfirm(event.target.value)} /></Label><FormMessage state={state} /><Button type="submit" disabled={pending} className="h-12 w-full">{pending ? "Updating…" : "Update password"}</Button></form></AuthShell>;
}
