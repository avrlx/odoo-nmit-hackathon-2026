"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, Eye, EyeOff, LoaderCircle, ShieldCheck, UserRound } from "lucide-react";
import { FormMessage, Input, Label } from "@/components/ui/FormControls";
import { Button } from "@/components/ui/button";
import { useDayflow } from "@/components/providers/DayflowProvider";

type DemoRole = "employee" | "admin";

const demoAccounts: Record<DemoRole, { email: string; password: string; label: string; detail: string }> = {
  employee: { email: "employee@dayflow.com", password: "DayflowEmp#2026!47", label: "Login as Employee", detail: "Personal workspace" },
  admin: { email: "admin@dayflow.com", password: "DayflowAdmin#2026!91", label: "Login as Admin", detail: "HR operations" },
};

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const { login } = useDayflow();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [state, setState] = useState<{ error?: string }>({});
  const [pending, setPending] = useState<DemoRole | "manual" | null>(null);

  function authenticate(emailValue: string, passwordValue: string, source: DemoRole | "manual") {
    setState({});
    setPending(source);
    const error = login(emailValue.trim(), passwordValue);
    if (error) {
      setState({ error });
      setPending(null);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    authenticate(email, password, "manual");
  }

  function loginDemo(role: DemoRole) {
    const account = demoAccounts[role];
    setEmail(account.email);
    setPassword(account.password);
    authenticate(account.email, account.password, role);
  }

  return (
    <form onSubmit={submit} className="space-y-4 sm:space-y-5">
      {mode === "signup" && <p className="rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-sm leading-5 text-indigo-700">Choose either demo workspace below. Your changes will stay in this browser.</p>}

      <div><Label>Email address<Input name="email" type="email" autoComplete="email" required placeholder="name@company.com" value={email} onChange={(event) => setEmail(event.target.value)} className="h-12 rounded-xl border-[#d9dbe2] px-4 focus:border-indigo-400 focus:ring-indigo-100" /></Label></div>
      <div>
        <Label>Password
          <span className="relative block">
            <Input name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required placeholder="Enter your password" value={password} onChange={(event) => setPassword(event.target.value)} className="h-12 rounded-xl border-[#d9dbe2] px-4 pr-12 focus:border-indigo-400 focus:ring-indigo-100" />
            <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} onClick={() => setShowPassword((visible) => !visible)} className="absolute right-1.5 top-[calc(50%+3px)] flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700">
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </span>
        </Label>
      </div>

      <div aria-live="polite"><FormMessage state={state} /></div>

      <Button type="submit" disabled={pending !== null} className="h-12 w-full rounded-xl bg-[#4f46e5] text-[15px] hover:bg-[#4338ca] focus:ring-indigo-500">
        {pending === "manual" ? <><LoaderCircle size={17} className="mr-2 animate-spin" />Opening workspace…</> : <>Sign in<ArrowRight size={17} className="ml-2" /></>}
      </Button>

      <div className="flex items-center gap-3 py-1"><span className="h-px flex-1 bg-[#e2e0da]" /><span className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Demo access</span><span className="h-px flex-1 bg-[#e2e0da]" /></div>

      <div className="grid grid-cols-2 gap-2 sm:gap-3">
        {(Object.entries(demoAccounts) as [DemoRole, (typeof demoAccounts)[DemoRole]][]).map(([role, account]) => {
          const Icon = role === "admin" ? ShieldCheck : UserRound;
          return <button key={role} type="button" disabled={pending !== null} onClick={() => loginDemo(role)} className="group flex min-h-[72px] items-center gap-2 rounded-xl border border-[#dedbd3] bg-[#fbfaf7] px-3 py-2.5 text-left transition hover:border-indigo-300 hover:bg-indigo-50/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50 sm:min-h-20 sm:gap-3 sm:px-4 sm:py-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm ring-1 ring-[#e3e1db] sm:h-10 sm:w-10"><Icon size={18} /></span>
            <span className="min-w-0"><span className="block text-xs font-bold leading-4 text-[#292b3a] sm:text-sm">{pending === role ? "Opening…" : account.label}</span><span className="mt-0.5 block text-[10px] leading-4 text-slate-500 sm:text-[11px]">{account.detail}</span></span>
          </button>;
        })}
      </div>

      <p className="hidden text-center text-xs leading-5 text-slate-400 sm:block">Demo authentication only. No production security or account creation is implied.</p>
    </form>
  );
}
