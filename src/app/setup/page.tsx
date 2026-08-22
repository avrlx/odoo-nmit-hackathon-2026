import { Database, FileCode2 } from "lucide-react";
import { Card } from "@/components/ui/card";

export default function SetupPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f8fc] p-4">
      <Card className="w-full max-w-2xl p-6 sm:p-8">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 text-purple-600"><Database size={23} /></span>
        <h1 className="mt-5 text-2xl font-bold text-slate-900">Connect Dayflow to Supabase</h1>
        <p className="mt-2 text-slate-500">The application is ready, but it needs your Supabase project credentials before users can sign in.</p>
        <div className="mt-6 space-y-4 text-sm text-slate-600">
          <div className="flex gap-3"><FileCode2 className="mt-0.5 shrink-0 text-purple-600" size={19} /><p>Run <code className="rounded bg-slate-100 px-1.5 py-0.5">supabase/migrations/20260822000000_dayflow_core.sql</code> in your Supabase SQL editor.</p></div>
          <div className="flex gap-3"><FileCode2 className="mt-0.5 shrink-0 text-purple-600" size={19} /><p>Copy <code className="rounded bg-slate-100 px-1.5 py-0.5">.env.example</code> to <code className="rounded bg-slate-100 px-1.5 py-0.5">.env.local</code> and add your project URL and anon key.</p></div>
        </div>
      </Card>
    </main>
  );
}
