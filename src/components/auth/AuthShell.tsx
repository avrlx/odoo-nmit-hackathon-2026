import type { ReactNode } from "react";
import { CalendarCheck2, CalendarDays, UsersRound, WalletCards } from "lucide-react";
import { StaffGridLogo } from "@/components/common/StaffGridLogo";

const features = [
  { label: "Attendance", icon: CalendarCheck2 },
  { label: "Leave", icon: CalendarDays },
  { label: "Payroll", icon: WalletCards },
  { label: "People", icon: UsersRound },
];

export function AuthShell({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <main className="min-h-screen overflow-hidden bg-[var(--dayflow-canvas)] lg:p-6">
      <div className="mx-auto grid min-h-screen max-w-[1540px] overflow-hidden border-[#dedbd3] bg-[#fbfaf7] lg:min-h-[calc(100vh-3rem)] lg:grid-cols-[0.82fr_1fr] lg:rounded-[28px] lg:border">
        <aside className="relative overflow-hidden border-b border-[#dedbd3] bg-[#efede7] px-5 py-4 sm:px-8 sm:py-7 lg:border-b-0 lg:border-r lg:px-12 lg:py-10 xl:px-16">
          <div aria-hidden="true" className="absolute -left-24 top-1/3 h-64 w-64 rounded-full border border-indigo-200/60" />
          <div aria-hidden="true" className="absolute -left-12 top-1/3 h-40 w-40 rounded-full border border-indigo-300/50" />

          <div className="relative z-10 flex h-full flex-col">
            <div className="flex items-center gap-3">
              <StaffGridLogo className="flex h-16 w-16 items-center justify-center rounded-2xl shadow-sm" width={64} height={64} />
              <div><p className="text-lg font-bold tracking-tight text-[#202231]">StaffGrid</p><p className="text-[9px] font-bold uppercase tracking-[0.3em] text-slate-500">Team workspace</p></div>
            </div>

            <div className="mt-4 max-w-xl sm:mt-7 lg:my-auto lg:mt-20">
              <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-indigo-600">One clear workday</p>
              <h2 className="mt-2 max-w-lg text-[1.7rem] font-bold leading-[1.08] tracking-[-0.04em] text-[#202231] sm:mt-3 sm:text-4xl lg:text-5xl xl:text-[3.5rem]">Your workday,<br className="hidden sm:block" /> perfectly aligned.</h2>
              <p className="mt-2 max-w-md text-xs leading-5 text-slate-600 sm:mt-4 sm:text-[15px] sm:leading-6">Attendance, time away, people and pay—organized into one calm workspace for your whole team.</p>

              <div className="relative mt-10 hidden h-48 max-w-lg lg:block" aria-hidden="true">
                <div className="absolute left-3 right-12 top-1/2 h-px bg-[#cac7bf]" />
                <div className="absolute left-3 top-[calc(50%-3px)] h-2 w-2 rounded-full bg-emerald-500 ring-4 ring-emerald-100" />
                <div className="absolute left-[39%] top-[calc(50%-5px)] h-3 w-3 rounded-full border-2 border-indigo-500 bg-[#efede7] ring-8 ring-indigo-100/70" />
                <div className="absolute right-10 top-[calc(50%-3px)] h-2 w-2 rounded-full bg-[#b7b4ad]" />
                <div className="absolute left-0 top-6 w-40 rounded-2xl border border-[#d9d6ce] bg-[#fbfaf7] p-4 shadow-[0_8px_25px_rgba(32,34,49,0.05)]">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">Today</p><p className="mt-3 text-xl font-bold text-[#202231]">09:04 am</p><p className="mt-1 text-xs text-emerald-700">Checked in</p>
                </div>
                <div className="absolute bottom-3 right-0 w-48 rounded-2xl bg-[#202231] p-4 text-white shadow-[0_10px_30px_rgba(32,34,49,0.12)]">
                  <div className="flex items-center justify-between"><span className="text-[10px] font-bold uppercase tracking-[0.16em] text-indigo-200">In flow</span><span className="h-2 w-2 rounded-full bg-emerald-400" /></div><p className="mt-3 text-2xl font-bold">4h 16m</p><p className="mt-1 text-xs text-slate-400">Working today</p>
                </div>
              </div>

              <div className="mt-6 hidden grid-cols-2 gap-2 sm:grid lg:mt-4">
                {features.map(({ label, icon: Icon }) => <div key={label} className="flex items-center gap-2 rounded-xl border border-[#dcd8d0] bg-white/60 px-3 py-2.5 text-xs font-semibold text-slate-600"><Icon size={15} className="text-indigo-600" /><span>{label}</span></div>)}
              </div>
            </div>

            <p className="mt-7 hidden text-xs leading-5 text-slate-500 lg:block">Local-first hackathon demo · No database or setup required</p>
          </div>
        </aside>

        <section className="flex items-start justify-center bg-[#fbfaf7] px-5 py-5 dark:bg-[var(--surface)] sm:px-8 sm:py-10 lg:items-center lg:px-12">
          <div className="w-full max-w-[430px]">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-indigo-600">Secure workspace</p>
            <h1 className="mt-3 text-3xl font-bold tracking-[-0.035em] text-[#202231] sm:text-4xl">{title}</h1>
            <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
            <div className="mt-5 sm:mt-7">{children}</div>
          </div>
        </section>
      </div>
    </main>
  );
}
