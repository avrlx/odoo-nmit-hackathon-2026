import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/common/EmptyState";
import { formatDate } from "@/lib/format";
import type { LeaveRequest, User } from "@/lib/types";

type LeaveWithEmployee = LeaveRequest & { employee?: Pick<User, "full_name" | "employee_id" | "avatar_url" | "department"> };

export function LeaveRequestsTable({ requests }: { requests: LeaveWithEmployee[] }) {
  return <Card className="overflow-hidden border-[#dcd8ce] shadow-none"><SectionTitle title="Recent leave requests" description="Latest employee submissions" href="/admin/leave" action="Review" />{requests.length === 0 ? <EmptyState title="No leave requests" description="New submissions will appear here." /> : <div className="divide-y">{requests.map((request) => <div key={request.id} className="grid gap-3 p-4 sm:grid-cols-[1fr_auto] sm:items-center"><div className="flex items-center gap-3"><Avatar name={request.employee?.full_name ?? "Unknown"} url={request.employee?.avatar_url} /><div className="min-w-0"><p className="truncate font-semibold text-slate-700">{request.employee?.full_name ?? "Unknown"}</p><p className="truncate text-xs text-slate-400">{request.leave_type} Leave · {formatDate(request.start_date)} – {formatDate(request.end_date)}</p></div></div><Badge variant={request.status as BadgeVariant}>{request.status}</Badge></div>)}</div>}</Card>;
}

export function EmployeesTable({ employees }: { employees: User[] }) {
  return <Card className="overflow-hidden border-[#dcd8ce] shadow-none"><SectionTitle title="Employee overview" description="Active team members" href="/admin/employees" action="View people" />{employees.length === 0 ? <EmptyState title="No employees" description="Registered employees will appear here." /> : <div className="divide-y">{employees.map((employee) => <Link key={employee.id} href={`/admin/employees/${employee.id}`} className="group flex items-center gap-3 p-4 hover:bg-slate-50"><Avatar name={employee.full_name} url={employee.avatar_url} /><div className="min-w-0 flex-1"><p className="truncate font-semibold text-slate-700 group-hover:text-indigo-700">{employee.full_name}</p><p className="truncate text-xs text-slate-400">{employee.designation} · {employee.department}</p></div><ArrowRight size={16} className="text-slate-300 group-hover:text-indigo-600" /></Link>)}</div>}</Card>;
}

function SectionTitle({ title, description, href, action }: { title: string; description: string; href: string; action: string }) { return <div className="flex items-center justify-between border-b p-5"><div><h2 className="font-bold">{title}</h2><p className="text-sm text-slate-500">{description}</p></div><Link href={href} className="text-xs font-bold text-indigo-700 hover:text-indigo-900">{action}</Link></div>; }
