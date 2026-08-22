"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction, signupAction, type ActionState } from "@/app/actions";
import { FormMessage, Input, Label, Select } from "@/components/ui/FormControls";
import { SubmitButton } from "@/components/ui/SubmitButton";

const initialState: ActionState = {};

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const action = mode === "login" ? loginAction : signupAction;
  const [state, formAction] = useActionState(action, initialState);
  const signup = mode === "signup";

  return (
    <form action={formAction} className="space-y-4">
      {signup && <div><Label>Full name<Input name="full_name" autoComplete="name" required placeholder="Aviral Singh" /></Label></div>}
      {signup && <div><Label>Employee ID<Input name="employee_id" required placeholder="EMP-001" /></Label></div>}
      <div><Label>Email<Input name="email" type="email" autoComplete="email" required placeholder="name@company.com" /></Label></div>
      <div><Label>Password<Input name="password" type="password" autoComplete={signup ? "new-password" : "current-password"} minLength={8} required placeholder="At least 8 characters" /></Label></div>
      {signup && <div><Label>Role<Select name="role" defaultValue="employee"><option value="employee">Employee</option><option value="admin">Administrator</option></Select></Label></div>}
      <FormMessage state={state} />
      <SubmitButton className="w-full" pendingLabel={signup ? "Creating account…" : "Signing in…"}>{signup ? "Create account" : "Sign in"}</SubmitButton>
      <p className="text-center text-sm text-slate-500">
        {signup ? "Already have an account?" : "New to Dayflow?"}{" "}
        <Link href={signup ? "/login" : "/signup"} className="font-semibold text-purple-600 hover:text-purple-700">{signup ? "Sign in" : "Create account"}</Link>
      </p>
    </form>
  );
}
