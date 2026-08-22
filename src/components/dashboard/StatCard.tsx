import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";

interface StatCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon: LucideIcon;
  tone?: "purple" | "emerald" | "amber" | "blue";
}

const tones = {
  purple: "bg-purple-50 text-purple-600",
  emerald: "bg-emerald-50 text-emerald-600",
  amber: "bg-amber-50 text-amber-600",
  blue: "bg-blue-50 text-blue-600",
};

export function StatCard({ title, value, description, icon: Icon, tone = "purple" }: StatCardProps) {
  return (
    <Card className="group p-5 transition duration-200 hover:-translate-y-0.5 hover:border-purple-200 hover:shadow-lg sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
          {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
        </div>
        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tones[tone]}`}>
          <Icon size={21} strokeWidth={2} />
        </span>
      </div>
    </Card>
  );
}
