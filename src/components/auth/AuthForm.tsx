"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { FormMessage, Input, Label } from "@/components/ui/FormControls";
import { Button } from "@/components/ui/button";
import { useDayflow } from "@/components/providers/DayflowProvider";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const signup = mode === "signup";
  const { login } = useDayflow();
  const [state, setState] = useState<{ error?: string }>({});

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const error = login(String(form.get("email") ?? ""), String(form.get("password") ?? ""));
    setState(error ? { error } : {});
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      {signup && <p className="rounded-xl bg-purple-50 px-4 py-3 text-sm text-purple-700">Dayflow is a local demo. Use one of the ready-made accounts below.</p>}
      <div><Label>Email<Input name="email" type="email" autoComplete="email" required placeholder="name@company.com" /></Label></div>
      <div><Label>Password<Input name="password" type="password" autoComplete="current-password" required placeholder="Enter demo password" /></Label></div>
      <FormMessage state={state} />
      <Button type="submit" className="w-full">Sign in</Button>
      <div className="grid gap-2 rounded-xl border bg-slate-50 p-3 text-xs text-slate-600"><button type="button" className="text-left" onClick={() => { const form = document.querySelector<HTMLFormElement>("form"); if (form) { (form.elements.namedItem("email") as HTMLInputElement).value = "employee@dayflow.com"; (form.elements.namedItem("password") as HTMLInputElement).value = "employee123"; } }}><strong>Employee:</strong> employee@dayflow.com / employee123</button><button type="button" className="text-left" onClick={() => { const form = document.querySelector<HTMLFormElement>("form"); if (form) { (form.elements.namedItem("email") as HTMLInputElement).value = "admin@dayflow.com"; (form.elements.namedItem("password") as HTMLInputElement).value = "admin123"; } }}><strong>Admin:</strong> admin@dayflow.com / admin123</button></div>
      <p className="text-center text-sm text-slate-500">
        {signup ? "Already have an account?" : "Need the demo accounts?"}{" "}
        <Link href={signup ? "/login" : "/signup"} className="font-semibold text-purple-600 hover:text-purple-700">{signup ? "Sign in" : "View credentials"}</Link>
      </p>
    </form>
  );
}
