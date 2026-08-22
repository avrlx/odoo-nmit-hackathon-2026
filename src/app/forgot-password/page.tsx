"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/button";
import { FormMessage, Input, Label } from "@/components/ui/FormControls";

export default function ForgotPasswordPage() {
  const [identifier, setIdentifier] = useState("");
  const [pending, setPending] = useState(false);
  const [state, setState] = useState<{ error?: string; success?: string }>({});
  async function submit(event: FormEvent) {
    event.preventDefault(); setPending(true); setState({});
    try {
      const response = await fetch("/api/auth/forgot-password", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ identifier }) });
      const result = await response.json();
      setState(response.ok ? { success: result.message } : { error: "Unable to request a reset link. Please try again." });
    } catch { setState({ error: "Unable to request a reset link. Please try again." }); }
    finally { setPending(false); }
  }
  return <AuthShell title="Reset your password" description="Enter your work email or Login ID and we’ll send recovery instructions to your work email."><form onSubmit={submit} className="space-y-5"><Label>Login ID or work email<Input required autoComplete="username" value={identifier} onChange={(event) => setIdentifier(event.target.value)} placeholder="Login ID or name@company.com" /></Label><FormMessage state={state} /><Button type="submit" disabled={pending} className="h-12 w-full">{pending ? "Sending…" : "Send reset link"}</Button><p className="text-center text-sm"><Link href="/login" className="font-semibold text-indigo-600 hover:underline">Back to sign in</Link></p></form></AuthShell>;
}
