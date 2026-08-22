"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  Building2,
  CalendarCheck2,
  CalendarClock,
  UserCheck,
  UserRound,
  UserX,
  UsersRound,
  X,
} from "lucide-react";
import { LeaveRequestsTable, EmployeesTable } from "@/components/admin/AdminTables";
import { EmptyState } from "@/components/common/EmptyState";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  ProtectedRoute,
  useDayflow,
} from "@/components/providers/DayflowProvider";
import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/ui/Avatar";
import { today } from "@/lib/format";
import type { User } from "@/lib/types";

type ModalType =
  | "employees"
  | "present"
  | "absent"
  | "pending"
  | null;

export default function AdminDashboardPage() {
  const { currentUser, state } = useDayflow();
  const [activeModal, setActiveModal] = useState<ModalType>(null);

  if (!currentUser) {
    return (
      <ProtectedRoute role="admin">
        <span />
      </ProtectedRoute>
    );
  }

  const employees = state.users.filter((user) => user.role === "employee");
  const todayDate = today();

  const todayAttendance = state.attendance.filter(
    (record) => record.date === todayDate
  );

  const presentEmployeeIds = new Set(
    todayAttendance
      .filter((record) => record.status === "present")
      .map((record) => record.employee_id)
  );

  const present = state.attendance.filter(
    (record) => record.date === todayDate && record.status === "present"
  ).length;

  const onLeave = state.leaveRequests.filter(
    (leave) =>
      leave.status === "approved" &&
      leave.start_date <= todayDate &&
      leave.end_date >= todayDate
  ).length;

  const absent = Math.max(0, employees.length - present - onLeave);

  const onLeaveEmployees = employees.filter((employee) =>
    state.leaveRequests.some(
      (leave) =>
        leave.employee_id === employee.id &&
        leave.status === "approved" &&
        leave.start_date <= todayDate &&
        leave.end_date >= todayDate
    )
  );

  const onLeaveEmployeeIds = new Set(
    onLeaveEmployees.map((employee) => employee.id)
  );

  const presentEmployees = employees.filter((employee) =>
    presentEmployeeIds.has(employee.id)
  );

  const absentEmployees = employees.filter(
    (employee) =>
      !presentEmployeeIds.has(employee.id) &&
      !onLeaveEmployeeIds.has(employee.id)
  );

  const pending = state.leaveRequests.filter(
    (leave) => leave.status === "pending"
  );

  const employeeMap = new Map(
    employees.map((employee) => [employee.id, employee])
  );

  const recentLeaves = [...state.leaveRequests]
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 5)
    .map((leave) => ({
      ...leave,
      employee: employeeMap.get(leave.employee_id),
    }));

  const greeting = new Date().getHours() < 12 ? "Good morning" : "Good afternoon";
  const total = Math.max(1, employees.length);

  const closeModal = () => setActiveModal(null);

  return (
    <ProtectedRoute role="admin">
      <DashboardLayout
        role="admin"
        title="Overview"
        userName={currentUser.full_name}
      >
        <div className="mb-7">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {greeting}, {currentUser.full_name.split(" ")[0]}
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Your workforce, decisions and follow-ups for today.
          </p>
        </div>

        <section className="grid gap-5 xl:grid-cols-[1.4fr_0.6fr]">
          <div
            role="button"
            tabIndex={0}
            onClick={() => setActiveModal("employees")}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                setActiveModal("employees");
              }
            }}
            className="cursor-pointer rounded-2xl transition hover:-translate-y-0.5 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
          >
            <Card className="border-[#dcd8ce] bg-[#202231] p-6 text-white shadow-none sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-300">
                    Workforce today
                  </p>
                  <p className="mt-3 text-5xl font-bold">{employees.length}</p>
                  <p className="mt-1 text-sm text-slate-400">
                    people across {new Set(employees.map((employee) => employee.department)).size} departments
                  </p>
                </div>
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10">
                  <UsersRound size={23} />
                </span>
              </div>
              <div className="mt-9 flex h-3 overflow-hidden rounded-full bg-white/10">
                <span className="bg-emerald-400" style={{ width: `${present / total * 100}%` }} />
                <span className="bg-blue-400" style={{ width: `${onLeave / total * 100}%` }} />
                <span className="bg-rose-300" style={{ width: `${absent / total * 100}%` }} />
              </div>
              <div className="mt-5 grid grid-cols-3 gap-3">
                <WorkforceItem icon={UserCheck} label="Present" value={present} tone="text-emerald-300" />
                <WorkforceItem icon={CalendarCheck2} label="On leave" value={onLeave} tone="text-blue-300" />
                <WorkforceItem icon={UserX} label="Absent" value={absent} tone="text-rose-300" />
              </div>
            </Card>
          </div>

          <div
            role="button"
            tabIndex={0}
            onClick={() => setActiveModal("pending")}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                setActiveModal("pending");
              }
            }}
            className="cursor-pointer rounded-2xl transition hover:-translate-y-0.5 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2"
          >
            <Card className="border-[#dcd8ce] p-6 shadow-none">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
                Pending actions
              </p>
              <div className="mt-6 flex items-center justify-between">
                <div>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                    <CalendarClock size={19} />
                  </span>
                  <p className="mt-4 text-3xl font-bold">{pending.length}</p>
                  <p className="text-sm text-slate-500">Leave requests</p>
                </div>
                <Link
                  href="/admin/leave"
                  className="flex h-10 w-10 items-center justify-center rounded-full border text-slate-500 hover:border-indigo-300 hover:text-indigo-700"
                  aria-label="Review leave requests"
                >
                  <ArrowRight size={18} />
                </Link>
              </div>
              <p className="mt-7 border-t pt-4 text-xs leading-5 text-slate-500">
                Reviewing requests keeps employee balances and workforce availability current.
              </p>
            </Card>
          </div>
        </section>

        <section className="mt-6 grid gap-6">
          <LeaveRequestsTable requests={recentLeaves} />
          <EmployeesTable employees={employees.slice(0, 5)} />
        </section>

        {activeModal && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                closeModal();
              }
            }}
          >
            <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    {activeModal === "employees" && "All Employees"}
                    {activeModal === "present" && "Employees Present Today"}
                    {activeModal === "absent" && "Absent / On Leave"}
                    {activeModal === "pending" && "Pending Leave Requests"}
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    {activeModal === "employees" && `${employees.length} employees`}
                    {activeModal === "present" && `${presentEmployees.length} employees present today`}
                    {activeModal === "absent" && `${absentEmployees.length} absent · ${onLeaveEmployees.length} on leave`}
                    {activeModal === "pending" && `${pending.length} pending request${pending.length === 1 ? "" : "s"}`}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeModal}
                  aria-label="Close"
                  className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="max-h-[60vh] overflow-y-auto p-4">
                {activeModal === "employees" && <EmployeeList employees={employees} />}
                {activeModal === "present" && (
                  <EmployeeList
                    employees={presentEmployees}
                    emptyMessage="No employees are marked present today."
                  />
                )}
                {activeModal === "absent" && (
                  <div className="space-y-6">
                    <EmployeeGroup
                      title="Absent"
                      count={absentEmployees.length}
                      employees={absentEmployees}
                      emptyMessage="No absent employees."
                    />

                    <EmployeeGroup
                      title="On Leave"
                      count={onLeaveEmployees.length}
                      employees={onLeaveEmployees}
                      emptyMessage="No employees are currently on leave."
                    />
                  </div>
                )}
                {activeModal === "pending" && (
                  <>
                    {pending.length === 0 ? (
                      <EmptyState
                        title="No pending requests"
                        description="There are no leave requests waiting for review."
                      />
                    ) : (
                      <div className="space-y-3">
                        {pending.map((leave) => {
                          const employee = employeeMap.get(leave.employee_id);

                          if (!employee) return null;

                          return (
                            <div
                              key={leave.id}
                              className="flex items-center gap-3 rounded-xl border border-slate-200 p-3"
                            >
                              <Avatar name={employee.full_name} url={employee.avatar_url} />

                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold text-slate-900">
                                  {employee.full_name}
                                </p>

                                <p className="text-xs text-slate-500">
                                  {employee.employee_id}
                                </p>

                                <p className="mt-1 text-xs text-slate-500">
                                  {leave.leave_type} · {leave.start_date} – {leave.end_date}
                                </p>
                              </div>

                              <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                                Pending
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </>
                )}
              </div>

              <div className="border-t border-slate-200 bg-slate-50 px-5 py-3 text-right">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </DashboardLayout>
    </ProtectedRoute>
  );
}

function WorkforceItem({ icon: Icon, label, value, tone }: { icon: typeof UserCheck; label: string; value: number; tone: string }) {
  return (
    <div>
      <Icon size={17} className={tone} />
      <p className="mt-2 text-2xl font-bold">{value}</p>
      <p className="text-xs text-slate-400">{label}</p>
    </div>
  );
}

function EmployeeList({
  employees,
  emptyMessage = "No employees found.",
}: {
  employees: User[];
  emptyMessage?: string;
}) {
  if (employees.length === 0) {
    return <EmptyState title="No employees" description={emptyMessage} />;
  }

  return (
    <div className="space-y-3">
      {employees.map((employee) => (
        <Link
          key={employee.id}
          href={`/admin/employees/${employee.id}`}
          className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 transition hover:border-indigo-200 hover:bg-indigo-50/40"
        >
          <Avatar name={employee.full_name} url={employee.avatar_url} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-900">
              {employee.full_name}
            </p>
            <p className="truncate text-xs text-slate-500">
              {employee.employee_id} · {employee.designation}
            </p>
          </div>
          <span className="text-xs font-medium text-slate-500">
            {employee.department}
          </span>
        </Link>
      ))}
    </div>
  );
}

function EmployeeGroup({
  title,
  count,
  employees,
  emptyMessage,
}: {
  title: string;
  count: number;
  employees: User[];
  emptyMessage: string;
}) {
  return (
    <section>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-900">{title}</h3>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
          {count}
        </span>
      </div>
      <EmployeeList employees={employees} emptyMessage={emptyMessage} />
    </section>
  );
}
