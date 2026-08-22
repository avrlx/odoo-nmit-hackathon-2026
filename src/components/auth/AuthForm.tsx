"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, Eye, EyeOff, LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FormMessage, Input, Label } from "@/components/ui/FormControls";
import { Button } from "@/components/ui/button";
import { useDayflow } from "@/components/providers/DayflowProvider";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const { login } = useDayflow();
  const router = useRouter();
  const [values, setValues] = useState({ companyName: "", name: "", email: "", phone: "", password: "", confirmPassword: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [state, setState] = useState<{ error?: string; success?: string }>({});
  const [pending, setPending] = useState(false);
  const set = (field: keyof typeof values, value: string) => setValues((current) => ({ ...current, [field]: value }));

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState({});
    if (mode === "signup" && values.password !== values.confirmPassword) return setState({ error: "Passwords do not match." });
    setPending(true);
    try {
      if (mode === "login") {
        const error = await login(values.email.trim(), values.password);
        if (error) setState({ error });
      } else {
        const response = await fetch("/api/auth/signup", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(values) });
        const result = await response.json();
        if (!response.ok) setState({ error: result.error ?? "Unable to create workspace." });
        else {
          const error = await login(values.email.trim(), values.password);
          if (error) setState({ success: "Workspace created. Please sign in.", error });
          else router.replace("/admin/employees");
        }
      }
    } finally { setPending(false); }
  }

  return <form onSubmit={submit} className="space-y-4 sm:space-y-5">
    {mode === "signup" && <>
      <Label>Company name<Input required minLength={2} value={values.companyName} onChange={(e) => set("companyName", e.target.value)} placeholder="Acme Technologies" /></Label>
      <div className="grid gap-4 sm:grid-cols-2"><Label>Your name<Input required minLength={2} autoComplete="name" value={values.name} onChange={(e) => set("name", e.target.value)} placeholder="Priya Sharma" /></Label><Label>Phone<Input required type="tel" autoComplete="tel" value={values.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+91 98765 43210" /></Label></div>
    </>}
    <Label>{mode === "login" ? "Login ID or email" : "Work email"}<Input name="email" type={mode === "signup" ? "email" : "text"} autoComplete="email" required placeholder={mode === "login" ? "Login ID or name@company.com" : "name@company.com"} value={values.email} onChange={(e) => set("email", e.target.value)} /></Label>
    <Label><span className="flex items-center justify-between"><span>Password</span>{mode === "login" && <Link href="/forgot-password" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 hover:underline">Forgot password?</Link>}</span><span className="relative block"><Input name="password" type={showPassword ? "text" : "password"} autoComplete={mode === "signup" ? "new-password" : "current-password"} required minLength={mode === "signup" ? 10 : undefined} value={values.password} onChange={(e) => set("password", e.target.value)} className="pr-12" /><button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((value) => !value)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700">{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></span>{mode === "signup" && <span className="mt-1 block text-xs font-normal text-slate-500">10+ characters with uppercase, lowercase, number and symbol.</span>}</Label>
    {mode === "signup" && <Label>Confirm password<Input type={showPassword ? "text" : "password"} autoComplete="new-password" required value={values.confirmPassword} onChange={(e) => set("confirmPassword", e.target.value)} /></Label>}
    <div aria-live="polite"><FormMessage state={state} /></div>
    <Button type="submit" disabled={pending} className="h-12 w-full rounded-xl bg-[#4f46e5] hover:bg-[#4338ca]">{pending ? <><LoaderCircle size={17} className="mr-2 animate-spin" />Please wait…</> : <>{mode === "signup" ? "Create admin workspace" : "Sign in"}<ArrowRight size={17} className="ml-2" /></>}</Button>
    <p className="text-center text-sm text-slate-500">{mode === "login" ? <>New company? <Link href="/signup" className="font-semibold text-indigo-600 hover:underline">Create an admin account</Link><span className="mt-1 block text-xs">Employees receive accounts from their HR administrator.</span></> : <>Already have an account? <Link href="/login" className="font-semibold text-indigo-600 hover:underline">Sign in</Link></>}</p>
  </form>;
}
