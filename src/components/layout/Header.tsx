"use client";

import {
  ArrowRight,
  Bell,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  CircleDollarSign,
  Clock3,
  LogOut,
  Menu,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useDayflow } from "@/components/providers/DayflowProvider";

interface HeaderProps {
  title: string;
  onMenuClick: () => void;
  userName?: string;
  userRole?: string;
}

type NotificationKind =
  | "leave"
  | "attendance"
  | "payroll"
  | "employee";

interface AppNotification {
  id: string;
  kind: NotificationKind;
  title: string;
  message: string;
  time: string;
  href: string;
  unread: boolean;
}

function formatDate(value: string) {
  const date = new Date(`${value}T00:00:00`);

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
  }).format(date);
}

function relativeTime(value: string) {
  const diff = Date.now() - new Date(value).getTime();
  const minutes = Math.max(0, Math.floor(diff / 60000));

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);

  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);

  return `${days}d ago`;
}

export function Header({
  title,
  onMenuClick,
  userName = "Aviral Singh",
  userRole = "Employee",
}: HeaderProps) {
  const router = useRouter();

  const { logout, state, currentUser } = useDayflow();

  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] =
    useState(false);
  const [readIds, setReadIds] = useState<string[]>([]);

  const profileRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);

  const initials = userName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const isAdmin =
    currentUser?.role === "admin" ||
    userRole.toLowerCase().includes("admin");

  const basePath = isAdmin ? "/admin" : "";

  const notifications = useMemo<AppNotification[]>(() => {
    if (!currentUser) return [];

    const result: AppNotification[] = [];
    const today = new Date().toISOString().slice(0, 10);

    /*
     * ============================================================
     * ADMIN NOTIFICATIONS
     * ============================================================
     */

    if (isAdmin) {
      /*
       * 1. LEAVE
       */
      const pendingLeave = state.leaveRequests.find(
        (request) => request.status === "pending",
      );

      if (pendingLeave) {
        const employee = state.users.find(
          (user) => user.id === pendingLeave.employee_id,
        );

        result.push({
          id: `leave-${pendingLeave.id}`,
          kind: "leave",
          title: "Leave request needs review",
          message: `${
            employee?.full_name ?? "An employee"
          } requested ${pendingLeave.leave_type.toLowerCase()} leave from ${formatDate(
            pendingLeave.start_date,
          )} to ${formatDate(pendingLeave.end_date)}.`,
          time: relativeTime(pendingLeave.created_at),
          href: `${basePath}/leave`,
          unread: true,
        });
      } else {
        result.push({
          id: "admin-leave-status",
          kind: "leave",
          title: "Leave requests are up to date",
          message:
            "There are currently no pending leave requests requiring approval.",
          time: "Today",
          href: `${basePath}/leave`,
          unread: false,
        });
      }

      /*
       * 2. ATTENDANCE
       */
      const employeeIds = new Set(
        state.users
          .filter((user) => user.role === "employee")
          .map((user) => user.id),
      );

      const absentRecord = state.attendance.find(
        (record) =>
          record.date === today &&
          record.status === "absent" &&
          employeeIds.has(record.employee_id),
      );

      if (absentRecord) {
        const employee = state.users.find(
          (user) => user.id === absentRecord.employee_id,
        );

        result.push({
          id: `absent-${absentRecord.id}`,
          kind: "attendance",
          title: "Attendance exception",
          message: `${
            employee?.full_name ?? "An employee"
          } is marked absent today.`,
          time: "Today",
          href: `${basePath}/attendance`,
          unread: true,
        });
      } else {
        result.push({
          id: "admin-attendance-status",
          kind: "attendance",
          title: "Attendance is on track",
          message:
            "No attendance exceptions require your attention today.",
          time: "Today",
          href: `${basePath}/attendance`,
          unread: false,
        });
      }

      /*
       * 3. PAYROLL
       */
      const pendingPayroll = state.payroll.find(
        (record) => record.payment_status === "pending",
      );

      if (pendingPayroll) {
        const employee = state.users.find(
          (user) => user.id === pendingPayroll.employee_id,
        );

        result.push({
          id: `payroll-${pendingPayroll.id}`,
          kind: "payroll",
          title: "Payroll payment pending",
          message: `${
            employee?.full_name ?? "An employee"
          } has a pending payroll record for ${pendingPayroll.month}.`,
          time: "Action required",
          href: `${basePath}/payroll`,
          unread: true,
        });
      } else {
        result.push({
          id: "admin-payroll-status",
          kind: "payroll",
          title: "Payroll is up to date",
          message:
            "There are no pending payroll payments requiring action.",
          time: "Today",
          href: `${basePath}/payroll`,
          unread: false,
        });
      }

      /*
       * 4. EMPLOYEE / WORKFORCE
       */
      const employeeCount = state.users.filter(
        (user) => user.role === "employee",
      ).length;

      result.push({
        id: "admin-employee-update",
        kind: "employee",
        title: "Workforce directory updated",
        message: `${employeeCount} employees are currently available in the workforce directory.`,
        time: "Today",
        href: `${basePath}/people`,
        unread: false,
      });
    }

    /*
     * ============================================================
     * EMPLOYEE NOTIFICATIONS
     * ============================================================
     */

    else {
      /*
       * 1. LEAVE
       */
      const latestLeave = state.leaveRequests
        .filter(
          (request) => request.employee_id === currentUser.id,
        )
        .sort((a, b) =>
          b.created_at.localeCompare(a.created_at),
        )[0];

      if (latestLeave) {
        const statusCopy =
          latestLeave.status === "approved"
            ? "Your leave request was approved."
            : latestLeave.status === "rejected"
              ? "Your leave request was rejected."
              : "Your leave request is waiting for HR review.";

        result.push({
          id: `leave-${latestLeave.id}`,
          kind: "leave",
          title:
            latestLeave.status === "pending"
              ? "Leave request submitted"
              : `Leave request ${latestLeave.status}`,
          message: `${statusCopy} ${
            latestLeave.leave_type
          } leave: ${formatDate(
            latestLeave.start_date,
          )} – ${formatDate(latestLeave.end_date)}.`,
          time: relativeTime(latestLeave.created_at),
          href: "/leave",
          unread: true,
        });
      } else {
        result.push({
          id: "employee-leave-status",
          kind: "leave",
          title: "Leave balance available",
          message:
            "You currently have no recent leave requests requiring attention.",
          time: "Today",
          href: "/leave",
          unread: false,
        });
      }

      /*
       * 2. ATTENDANCE
       */
      const todayRecord = state.attendance.find(
        (record) =>
          record.employee_id === currentUser.id &&
          record.date === today,
      );

      if (!todayRecord) {
        result.push({
          id: `checkin-${today}`,
          kind: "attendance",
          title: "Don't forget to check in",
          message:
            "Your attendance has not been recorded for today yet.",
          time: "Today",
          href: "/attendance",
          unread: true,
        });
      } else if (
        todayRecord.check_in &&
        !todayRecord.check_out &&
        todayRecord.status === "present"
      ) {
        result.push({
          id: `checkout-${today}`,
          kind: "attendance",
          title: "Workday in progress",
          message:
            "You are checked in. Remember to check out when your workday ends.",
          time: "Today",
          href: "/attendance",
          unread: true,
        });
      } else {
        result.push({
          id: `attendance-complete-${today}`,
          kind: "attendance",
          title: "Attendance recorded",
          message:
            "Your attendance for today has been successfully recorded.",
          time: "Today",
          href: "/attendance",
          unread: false,
        });
      }

      /*
       * 3. PAYROLL
       */
      const latestPayroll = state.payroll
        .filter(
          (record) => record.employee_id === currentUser.id,
        )
        .sort((a, b) => b.month.localeCompare(a.month))[0];

      if (latestPayroll?.payment_status === "pending") {
        result.push({
          id: `payroll-${latestPayroll.id}`,
          kind: "payroll",
          title: "Payslip payment pending",
          message: `Your ${latestPayroll.month} payroll record is still pending.`,
          time: "Payroll",
          href: "/payroll",
          unread: true,
        });
      } else {
        result.push({
          id: "employee-payroll-status",
          kind: "payroll",
          title: "Latest payslip available",
          message:
            "Your latest payroll information is available in the payroll section.",
          time: "Today",
          href: "/payroll",
          unread: false,
        });
      }

      /*
       * 4. EMPLOYEE / PROFILE
       */
      result.push({
        id: "employee-profile",
        kind: "employee",
        title: "Keep your profile updated",
        message:
          "Make sure your contact information and employee details are up to date.",
        time: "Today",
        href: "/profile",
        unread: false,
      });
    }

    /*
     * ============================================================
     * MAXIMUM 5 NOTIFICATIONS
     *
     * Only one notification of each type is displayed.
     * There is NO generic "Dayflow information" notification.
     * ============================================================
     */

    const uniqueNotifications: AppNotification[] = [];
    const seenTypes = new Set<NotificationKind>();

    for (const notification of result) {
      if (seenTypes.has(notification.kind)) {
        continue;
      }

      seenTypes.add(notification.kind);
      uniqueNotifications.push(notification);

      if (uniqueNotifications.length === 5) {
        break;
      }
    }

    return uniqueNotifications;
  }, [basePath, currentUser, isAdmin, state]);

  const unreadCount = notifications.filter(
    (notification) =>
      notification.unread &&
      !readIds.includes(notification.id),
  ).length;

  /*
   * ============================================================
   * CLOSE DROPDOWNS WHEN CLICKING OUTSIDE
   * ============================================================
   */

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;

      if (
        profileRef.current &&
        !profileRef.current.contains(target)
      ) {
        setProfileOpen(false);
      }

      if (
        notificationsRef.current &&
        !notificationsRef.current.contains(target)
      ) {
        setNotificationsOpen(false);
      }
    }

    document.addEventListener(
      "mousedown",
      handleClickOutside,
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside,
      );
    };
  }, []);

  /*
   * ============================================================
   * NOTIFICATION ACTIONS
   * ============================================================
   */

  function markAsRead(id: string) {
    setReadIds((current) =>
      current.includes(id)
        ? current
        : [...current, id],
    );
  }

  function markAllAsRead() {
    setReadIds(
      notifications.map(
        (notification) => notification.id,
      ),
    );
  }

  function openNotification(
    notification: AppNotification,
  ) {
    markAsRead(notification.id);
    setNotificationsOpen(false);
    router.push(notification.href);
  }

  /*
   * ============================================================
   * NOTIFICATION ICON
   * ============================================================
   */

  function notificationIcon(
    kind: NotificationKind,
  ) {
    switch (kind) {
      case "leave":
        return (
          <CalendarClock className="h-4 w-4 text-amber-600" />
        );

      case "attendance":
        return (
          <Clock3 className="h-4 w-4 text-blue-600" />
        );

      case "payroll":
        return (
          <CircleDollarSign className="h-4 w-4 text-emerald-600" />
        );

      case "employee":
        return (
          <UserRound className="h-4 w-4 text-purple-600" />
        );
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      {/* ========================================================
          LEFT SIDE
          ======================================================== */}

      <div className="flex min-w-0 items-center gap-3">
        <button
          aria-label="Open navigation"
          className="rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-50 lg:hidden"
          onClick={onMenuClick}
        >
          <Menu size={21} />
        </button>

        <h1 className="truncate text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
          {title}
        </h1>
      </div>

      {/* ========================================================
          RIGHT SIDE
          ======================================================== */}

      <div className="flex items-center gap-3 sm:gap-5">
        {/* ======================================================
            NOTIFICATIONS
            ====================================================== */}

        <div
          className="relative"
          ref={notificationsRef}
        >
          <button
            type="button"
            aria-label="Notifications"
            aria-expanded={notificationsOpen}
            aria-haspopup="dialog"
            onClick={() => {
              setNotificationsOpen(
                (current) => !current,
              );

              setProfileOpen(false);
            }}
            className={`relative rounded-xl p-2.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 ${
              notificationsOpen
                ? "bg-slate-100 text-slate-800"
                : ""
            }`}
          >
            <Bell size={20} />

            {unreadCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex min-h-4 min-w-4 items-center justify-center rounded-full bg-purple-600 px-1 text-[9px] font-bold text-white ring-2 ring-white">
                {unreadCount > 9
                  ? "9+"
                  : unreadCount}
              </span>
            )}
          </button>

          {/* ====================================================
              NOTIFICATION POPUP
              ==================================================== */}

          {notificationsOpen && (
            <div
              role="dialog"
              aria-label="Notifications"
              className="absolute right-0 top-14 z-50 w-[min(400px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
            >
              {/* HEADER */}

              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4">
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    Notifications
                  </p>

                  <p className="mt-0.5 text-xs text-slate-500">
                    {unreadCount > 0
                      ? `${unreadCount} ${
                          unreadCount === 1
                            ? "notification"
                            : "notifications"
                        } need your attention`
                      : "You're all caught up"}
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllAsRead}
                      className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-purple-600 hover:bg-purple-50"
                    >
                      Mark all read
                    </button>
                  )}

                  <button
                    type="button"
                    aria-label="Close notifications"
                    onClick={() =>
                      setNotificationsOpen(false)
                    }
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              {/* =================================================
                  NOTIFICATION LIST
                  ================================================= */}

              <div className="max-h-[460px] overflow-y-auto">
                {notifications.map(
                  (notification) => {
                    const unread =
                      notification.unread &&
                      !readIds.includes(
                        notification.id,
                      );

                    return (
                      <button
                        key={notification.id}
                        type="button"
                        onClick={() =>
                          openNotification(
                            notification,
                          )
                        }
                        className={`group flex w-full gap-3 border-b border-slate-100 px-4 py-4 text-left transition hover:bg-slate-50 ${
                          unread
                            ? "bg-purple-50/40"
                            : "bg-white"
                        }`}
                      >
                        {/* ICON */}

                        <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50">
                          {notificationIcon(
                            notification.kind,
                          )}
                        </span>

                        {/* CONTENT */}

                        <span className="min-w-0 flex-1">
                          <span className="flex items-start justify-between gap-3">
                            <span className="text-sm font-semibold text-slate-800">
                              {notification.title}
                            </span>

                            {unread && (
                              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-purple-600" />
                            )}
                          </span>

                          <span className="mt-1 block text-xs leading-5 text-slate-500">
                            {notification.message}
                          </span>

                          <span className="mt-2 flex items-center gap-1 text-[11px] font-medium text-slate-400">
                            {notification.time}

                            <ArrowRight
                              size={12}
                              className="opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100"
                            />
                          </span>
                        </span>
                      </button>
                    );
                  },
                )}
              </div>

              {/* =================================================
                  EMPTY STATE
                  ================================================= */}

              {notifications.length === 0 && (
                <div className="flex flex-col items-center px-6 py-10 text-center">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50">
                    <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                  </span>

                  <p className="mt-3 text-sm font-semibold text-slate-800">
                    No new notifications
                  </p>

                  <p className="mt-1 max-w-xs text-xs leading-5 text-slate-500">
                    New HR actions, attendance
                    exceptions and payroll updates
                    will appear here.
                  </p>
                </div>
              )}

              {/* =================================================
                  FOOTER
                  ================================================= */}

              <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-3">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] text-slate-400">
                    Showing up to 5 notifications
                  </p>

                  <p className="text-[11px] font-medium text-purple-500">
                    {notifications.length}/5
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* DIVIDER */}

        <div className="h-8 w-px bg-slate-200" />

        {/* ========================================================
            PROFILE
            ======================================================== */}

        <div
          className="relative"
          ref={profileRef}
        >
          <button
            type="button"
            onClick={() => {
              setProfileOpen(
                (prev) => !prev,
              );

              setNotificationsOpen(false);
            }}
            aria-expanded={profileOpen}
            aria-haspopup="menu"
            className="flex items-center gap-3 rounded-xl p-1.5 transition hover:bg-slate-50"
          >
            {/* AVATAR */}

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100 text-sm font-bold text-purple-700">
              {initials}
            </div>

            {/* USER INFO */}

            <div className="hidden text-left sm:block">
              <p className="text-sm font-semibold leading-5 text-slate-800">
                {userName}
              </p>

              <p className="text-xs text-slate-500">
                {userRole}
              </p>
            </div>

            {/* CHEVRON */}

            <ChevronDown
              size={16}
              className={`hidden text-slate-400 transition-transform sm:block ${
                profileOpen
                  ? "rotate-180"
                  : ""
              }`}
            />
          </button>

          {/* ======================================================
              PROFILE DROPDOWN
              ====================================================== */}

          {profileOpen && (
            <div
              role="menu"
              className="absolute right-0 top-14 z-50 w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
            >
              {/* PROFILE HEADER */}

              <div className="border-b border-slate-100 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-purple-100 font-bold text-purple-700">
                    {initials}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">
                      {userName}
                    </p>

                    <p className="text-xs text-slate-500">
                      {userRole}
                    </p>
                  </div>
                </div>
              </div>

              {/* PROFILE OPTIONS */}

              <div className="p-2">
                <div className="flex items-center gap-3 rounded-xl px-3 py-3">
                  <ShieldCheck
                    size={18}
                    className="text-purple-600"
                  />

                  <div>
                    <p className="text-sm font-medium text-slate-800">
                      Administrator Account
                    </p>

                    <p className="text-xs text-slate-500">
                      Full access enabled
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    logout();
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50"
                >
                  <LogOut size={18} />
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}