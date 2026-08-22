"use client";

import { useState } from "react";
import {
  Building2,
  CalendarCheck2,
  CalendarClock,
  UsersRound,
  X,
  UserRound,
} from "lucide-react";
import { LeaveRequestsTable, EmployeesTable } from "@/components/admin/AdminTables";
import { StatCard } from "@/components/dashboard/StatCard";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  ProtectedRoute,
  useDayflow,
} from "@/components/providers/DayflowProvider";
import { today } from "@/lib/format";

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

  const pendingEmployees = Array.from(
    new Set(pending.map((leave) => leave.employee_id))
  )
    .map((employeeId) => employeeMap.get(employeeId))
    .filter(Boolean);

  const recentLeaves = [...state.leaveRequests]
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 5)
    .map((leave) => ({
      ...leave,
      employee: employeeMap.get(leave.employee_id),
    }));

  const closeModal = () => setActiveModal(null);

  return (
    <ProtectedRoute role="admin">
      <DashboardLayout
        role="admin"
        title="Admin Dashboard"
        userName={currentUser.full_name}
      >
        <div className="mb-7">
          <p className="text-2xl font-bold sm:text-3xl">
            Good morning, {currentUser.full_name.split(" ")[0]}
          </p>

          <p className="mt-2 text-sm text-slate-500">
            A clear view of your people and operations today.
          </p>
        </div>

        {/* Dashboard Statistics */}
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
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
            <StatCard
              title="Total Employees"
              value={employees.length}
              icon={UsersRound}
              tone="purple"
            />
          </div>

          <div
            role="button"
            tabIndex={0}
            onClick={() => setActiveModal("present")}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                setActiveModal("present");
              }
            }}
            className="cursor-pointer rounded-2xl transition hover:-translate-y-0.5 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
          >
            <StatCard
              title="Present Today"
              value={presentEmployees.length}
              icon={CalendarCheck2}
              tone="emerald"
            />
          </div>

          <div
            role="button"
            tabIndex={0}
            onClick={() => setActiveModal("absent")}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                setActiveModal("absent");
              }
            }}
            className="cursor-pointer rounded-2xl transition hover:-translate-y-0.5 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <StatCard
              title="Absent / On Leave"
              value={`${absentEmployees.length} / ${onLeaveEmployees.length}`}
              icon={Building2}
              tone="blue"
            />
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
            <StatCard
              title="Pending Leaves"
              value={pending.length}
              icon={CalendarClock}
              tone="amber"
            />
          </div>
        </section>

        {/* Existing dashboard content */}
        <section className="mt-6 grid gap-6">
          <LeaveRequestsTable requests={recentLeaves} />
          <EmployeesTable employees={employees.slice(0, 5)} />
        </section>

        {/* Employee Modal */}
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
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    {activeModal === "employees" && "All Employees"}
                    {activeModal === "present" && "Employees Present Today"}
                    {activeModal === "absent" && "Absent / On Leave"}
                    {activeModal === "pending" && "Pending Leave Requests"}
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    {activeModal === "employees" &&
                      `${employees.length} employees`}
                    {activeModal === "present" &&
                      `${presentEmployees.length} employees present today`}
                    {activeModal === "absent" &&
                      `${absentEmployees.length} absent · ${onLeaveEmployees.length} on leave`}
                    {activeModal === "pending" &&
                      `${pending.length} pending request${
                        pending.length === 1 ? "" : "s"
                      }`}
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

              {/* Modal Content */}
              <div className="max-h-[60vh] overflow-y-auto p-4">
                {/* All Employees */}
                {activeModal === "employees" && (
                  <EmployeeList employees={employees} />
                )}

                {/* Present */}
                {activeModal === "present" && (
                  <EmployeeList
                    employees={presentEmployees}
                    emptyMessage="No employees are marked present today."
                  />
                )}

                {/* Absent / On Leave */}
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

                {/* Pending Leaves */}
                {activeModal === "pending" && (
                  <>
                    {pending.length === 0 ? (
                      <EmptyState message="There are no pending leave requests." />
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
                              <EmployeeAvatar name={employee.full_name} />

                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold text-slate-900">
                                  {employee.full_name}
                                </p>

                                <p className="text-xs text-slate-500">
                                  {employee.employee_code}
                                </p>

                                <p className="mt-1 text-xs text-slate-500">
                                  {leave.leave_type} · {leave.start_date} –{" "}
                                  {leave.end_date}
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

              {/* Modal Footer */}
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

/* -------------------------------------------------------------------------- */
/* Helper Components                                                           */
/* -------------------------------------------------------------------------- */

function EmployeeList({
  employees,
  emptyMessage = "No employees found.",
}: {
  employees: Array<{
    id: string;
    full_name: string;
    employee_code: string;
  }>;
  emptyMessage?: string;
}) {
  if (employees.length === 0) {
    return <EmptyState message={emptyMessage} />;
  }

  return (
    <div className="space-y-2">
      {employees.map((employee) => (
        <div
          key={employee.id}
          className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 transition hover:bg-slate-50"
        >
          <EmployeeAvatar name={employee.full_name} />

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">
              {employee.full_name}
            </p>

            <p className="text-xs text-slate-500">
              {employee.employee_code}
            </p>
          </div>
        </div>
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
  employees: Array<{
    id: string;
    full_name: string;
    employee_code: string;
  }>;
  emptyMessage: string;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-900">{title}</h3>

        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
          {count}
        </span>
      </div>

      <EmployeeList
        employees={employees}
        emptyMessage={emptyMessage}
      />
    </div>
  );
}

function EmployeeAvatar({ name }: { name: string }) {
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-purple-100 text-xs font-bold text-purple-700">
      {initials || <UserRound size={16} />}
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 px-6 py-10 text-center">
      <UsersRound className="mb-2 text-slate-300" size={28} />

      <p className="text-sm font-medium text-slate-600">{message}</p>
    </div>
  );
}