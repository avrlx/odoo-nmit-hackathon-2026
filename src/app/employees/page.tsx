"use client";
import { useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ProtectedRoute, useDayflow } from "@/components/providers/DayflowProvider";
import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/badge";
import { Input, Label } from "@/components/ui/FormControls";

export default function EmployeesPage() { const { currentUser, state } = useDayflow(); const [search,setSearch]=useState(""); if(!currentUser) return <ProtectedRoute role="employee"><span/></ProtectedRoute>;
  const today=new Date().toISOString().slice(0,10); const people=state.users.filter((user)=>`${user.full_name} ${user.department} ${user.designation}`.toLowerCase().includes(search.toLowerCase()));
  return <ProtectedRoute role="employee"><DashboardLayout role="employee" title="Employees" userName={currentUser.full_name}><div className="mb-7"><h1 className="text-3xl font-bold">Employee directory</h1><p className="mt-2 text-sm text-slate-500">People in your company.</p></div><Card className="mb-5 p-4"><Label><span className="flex items-center gap-2"><Search size={15}/>Search people</span><Input value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="Name, department or designation"/></Label></Card><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{people.map((person)=>{ const attendance=state.attendance.find((row)=>row.employee_id===person.id&&row.date===today); const leave=state.leaveRequests.some((row)=>row.employee_id===person.id&&row.status==="approved"&&row.start_date<=today&&row.end_date>=today); const status=leave?"On Leave":attendance?"Present":"Absent"; return <Link key={person.id} href={person.id===currentUser.id?"/profile":`/employees/${person.id}`}><Card className="h-full p-5 transition hover:-translate-y-0.5 hover:border-indigo-300"><div className="flex justify-between"><Avatar name={person.full_name} url={person.avatar_url}/><Badge variant={status==="Present"?"active":status==="On Leave"?"pending":"rejected"}>{status}</Badge></div><h2 className="mt-5 font-bold">{person.full_name}</h2><p className="text-sm text-slate-500">{person.designation}</p><p className="mt-4 border-t pt-4 text-xs font-semibold text-slate-600">{person.department}</p></Card></Link>;})}</div></DashboardLayout></ProtectedRoute>;
}
