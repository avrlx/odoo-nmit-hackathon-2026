import Link from "next/link";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/common/EmptyState";
import { formatDate } from "@/lib/format";
import type { LeaveRequest, Profile } from "@/lib/supabase/types";

type LeaveWithEmployee = LeaveRequest & { employee?: Pick<Profile, "full_name" | "employee_id"> };

function Initials({ name }: { name: string }) {
  return <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-600">{name.split(" ").map((part) => part[0]).join("").slice(0, 2)}</span>;
}

export function LeaveRequestsTable({ requests }: { requests: LeaveWithEmployee[] }) {
  return <Card className="overflow-hidden"><div className="flex items-center justify-between p-5 sm:p-6"><div><h2 className="font-bold text-slate-900">Recent Leave Requests</h2><p className="mt-1 text-sm text-slate-500">Latest employee leave submissions</p></div><Link href="/admin/leave" className="text-sm font-semibold text-purple-600">View all</Link></div>{requests.length === 0 ? <EmptyState title="No leave requests" description="New submissions will appear here." /> : <div className="overflow-x-auto"><table className="w-full min-w-[650px] text-left text-sm"><thead className="border-y bg-slate-50 text-xs uppercase text-slate-400"><tr><th className="px-6 py-3">Employee</th><th className="px-6 py-3">Leave Type</th><th className="px-6 py-3">Dates</th><th className="px-6 py-3">Status</th></tr></thead><tbody className="divide-y divide-slate-100">{requests.map((request) => <tr key={request.id}><td className="px-6 py-4"><div className="flex items-center gap-3"><Initials name={request.employee?.full_name ?? "Unknown"} /><div><p className="font-semibold text-slate-700">{request.employee?.full_name ?? "Unknown"}</p><p className="text-xs text-slate-400">{request.employee?.employee_id}</p></div></div></td><td className="px-6 py-4 text-slate-600">{request.leave_type}</td><td className="px-6 py-4 whitespace-nowrap text-slate-600">{formatDate(request.start_date)} – {formatDate(request.end_date)}</td><td className="px-6 py-4"><Badge variant={request.status as BadgeVariant}>{request.status}</Badge></td></tr>)}</tbody></table></div>}</Card>;
}

export function EmployeesTable({ employees }: { employees: Profile[] }) {
  return <Card className="overflow-hidden"><div className="flex items-center justify-between p-5 sm:p-6"><div><h2 className="font-bold text-slate-900">Employee Management</h2><p className="mt-1 text-sm text-slate-500">Your active team members</p></div><Link href="/admin/employees" className="text-sm font-semibold text-purple-600">Manage</Link></div>{employees.length === 0 ? <EmptyState title="No employees" description="Registered employees will appear here." /> : <div className="overflow-x-auto"><table className="w-full min-w-[700px] text-left text-sm"><thead className="border-y bg-slate-50 text-xs uppercase text-slate-400"><tr><th className="px-6 py-3">Employee</th><th className="px-6 py-3">Department</th><th className="px-6 py-3">Role</th><th className="px-6 py-3">Status</th></tr></thead><tbody className="divide-y divide-slate-100">{employees.map((employee) => <tr key={employee.id}><td className="px-6 py-4"><Link href={`/admin/employees/${employee.id}`} className="flex items-center gap-3 hover:text-purple-600"><Initials name={employee.full_name} /><div><p className="font-semibold">{employee.full_name}</p><p className="text-xs text-slate-400">{employee.employee_id}</p></div></Link></td><td className="px-6 py-4 text-slate-600">{employee.department ?? "—"}</td><td className="px-6 py-4 text-slate-600">{employee.designation ?? employee.role}</td><td className="px-6 py-4"><Badge variant="active">Active</Badge></td></tr>)}</tbody></table></div>}</Card>;
}
