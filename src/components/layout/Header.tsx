"use client";

import {
  Bell,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  Clock3,
  FileText,
  LogOut,
  Menu,
  ShieldCheck,
  UserCheck,
  UserX,
  XCircle,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useDayflow } from "@/components/providers/DayflowProvider";

interface HeaderProps {
  title: string;
  onMenuClick: () => void;
  userName?: string;
  userRole?: string;
}

interface NotificationItem {
  id: number;
  title: string;
  message: string;
  time: string;
  type: "success" | "warning" | "info" | "danger";
  read?: boolean;
}

const employeeNotifications: NotificationItem[] = [
  {
    id: 1,
    title: "Leave request approved",
    message: "Your leave request has been approved by HR.",
    time: "10 min ago",
    type: "success",
    read: false,
  },
  {
    id: 2,
    title: "Attendance reminder",
    message: "Don't forget to check in for today's workday.",
    time: "1 hour ago",
    type: "warning",
    read: false,
  },
  {
    id: 3,
    title: "Payslip available",
    message: "Your latest payslip is now available to view.",
    time: "Yesterday",
    type: "info",
    read: false,
  },
  {
    id: 4,
    title: "Leave request pending",
    message: "Your recent leave request is waiting for HR review.",
    time: "2 days ago",
    type: "info",
    read: true,
  },
];

const adminNotifications: NotificationItem[] = [
  {
    id: 1,
    title: "Leave request needs review",
    message: "Meera Kapoor submitted a new leave request.",
    time: "10 min ago",
    type: "warning",
    read: false,
  },
  {
    id: 2,
    title: "Employee absent today",
    message: "One employee has not checked in today.",
    time: "1 hour ago",
    type: "danger",
    read: false,
  },
  {
    id: 3,
    title: "Payroll action required",
    message: "Review and publish the latest payroll records.",
    time: "3 hours ago",
    type: "info",
    read: false,
  },
  {
    id: 4,
    title: "Employee information updated",
    message: "An employee recently updated their profile.",
    time: "Yesterday",
    type: "success",
    read: true,
  },
];

export function Header({
  title,
  onMenuClick,
  userName = "Aviral Singh",
  userRole = "Employee",
}: HeaderProps) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const profileRef = useRef<HTMLDivElement>(null);
  const notificationRef = useRef<HTMLDivElement>(null);

  const { logout } = useDayflow();

  const isAdmin =
    userRole.toLowerCase().includes("admin") ||
    userRole.toLowerCase().includes("administrator");

  const initials = userName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  useEffect(() => {
    setNotifications(
      isAdmin ? adminNotifications : employeeNotifications
    );
  }, [isAdmin]);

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
        notificationRef.current &&
        !notificationRef.current.contains(target)
      ) {
        setNotificationsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;

  function openNotifications() {
    setNotificationsOpen((prev) => !prev);
    setProfileOpen(false);
  }

  function markAllAsRead() {
    setNotifications((current) =>
      current.map((notification) => ({
        ...notification,
        read: true,
      }))
    );
  }

  function getNotificationIcon(notification: NotificationItem) {
    const iconClass = "h-4 w-4";

    switch (notification.type) {
      case "success":
        return (
          <CheckCircle2
            className={`${iconClass} text-emerald-600`}
          />
        );

      case "warning":
        return (
          <Clock3
            className={`${iconClass} text-amber-600`}
          />
        );

      case "danger":
        return (
          <UserX
            className={`${iconClass} text-red-600`}
          />
        );

      default:
        return (
          <FileText
            className={`${iconClass} text-purple-600`}
          />
        );
    }
  }

  function getNotificationBackground(
    notification: NotificationItem
  ) {
    switch (notification.type) {
      case "success":
        return "bg-emerald-50";

      case "warning":
        return "bg-amber-50";

      case "danger":
        return "bg-red-50";

      default:
        return "bg-purple-50";
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      {/* Left side */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          aria-label="Open navigation"
          className="rounded-xl border border-slate-200 p-2.5 text-slate-600 transition hover:bg-slate-50 lg:hidden"
          onClick={onMenuClick}
        >
          <Menu size={21} />
        </button>

        <h1 className="truncate text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
          {title}
        </h1>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-3 sm:gap-5">

        {/* Notifications */}
        <div
          className="relative"
          ref={notificationRef}
        >
          <button
            type="button"
            aria-label="Notifications"
            aria-expanded={notificationsOpen}
            onClick={openNotifications}
            className={`relative rounded-xl p-2.5 transition ${
              notificationsOpen
                ? "bg-purple-50 text-purple-700"
                : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            }`}
          >
            <Bell size={20} />

            {unreadCount > 0 && (
              <span className="absolute right-2 top-2 flex h-2 w-2 rounded-full bg-purple-500 ring-2 ring-white" />
            )}
          </button>

          {/* Notification panel */}
          {notificationsOpen && (
            <div className="absolute right-0 top-14 z-50 w-[360px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">

              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    Notifications
                  </h2>

                  <p className="mt-0.5 text-xs text-slate-500">
                    {isAdmin
                      ? "Updates requiring your attention"
                      : "Your latest StaffGrid updates"}
                  </p>
                </div>

                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllAsRead}
                    className="text-xs font-semibold text-purple-600 hover:text-purple-700"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              {/* Notifications */}
              <div className="max-h-[420px] overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="px-6 py-12 text-center">
                    <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
                      <Bell
                        size={20}
                        className="text-slate-400"
                      />
                    </div>

                    <p className="text-sm font-semibold text-slate-800">
                      You're all caught up
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      No new notifications.
                    </p>
                  </div>
                ) : (
                  notifications.map((notification) => (
                    <button
                      type="button"
                      key={notification.id}
                      onClick={() => {
                        setNotifications((current) =>
                          current.map((item) =>
                            item.id === notification.id
                              ? { ...item, read: true }
                              : item
                          )
                        );
                      }}
                      className={`flex w-full gap-3 border-b border-slate-100 px-5 py-4 text-left transition hover:bg-slate-50 ${
                        !notification.read
                          ? "bg-purple-50/30"
                          : "bg-white"
                      }`}
                    >
                      {/* Icon */}
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${getNotificationBackground(
                          notification
                        )}`}
                      >
                        {getNotificationIcon(notification)}
                      </div>

                      {/* Content */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-semibold text-slate-800">
                            {notification.title}
                          </p>

                          {!notification.read && (
                            <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-purple-500" />
                          )}
                        </div>

                        <p className="mt-1 text-xs leading-5 text-slate-500">
                          {notification.message}
                        </p>

                        <p className="mt-1.5 text-[11px] font-medium text-slate-400">
                          {notification.time}
                        </p>
                      </div>
                    </button>
                  ))
                )}
              </div>

              {/* Footer */}
              <div className="border-t border-slate-100 px-5 py-3">
                <button
                  type="button"
                  onClick={() => setNotificationsOpen(false)}
                  className="w-full rounded-xl py-2 text-xs font-semibold text-purple-600 transition hover:bg-purple-50"
                >
                  Close notifications
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="h-8 w-px bg-slate-200" />

        {/* Profile */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotificationsOpen(false);
            }}
            aria-expanded={profileOpen}
            aria-haspopup="menu"
            className="flex items-center gap-3 rounded-xl p-1.5 transition hover:bg-slate-50"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100 text-sm font-bold text-purple-700">
              {initials}
            </div>

            <div className="hidden text-left sm:block">
              <p className="text-sm font-semibold leading-5 text-slate-800">
                {userName}
              </p>

              <p className="text-xs text-slate-500">
                {userRole}
              </p>
            </div>

            <ChevronDown
              size={16}
              className={`hidden text-slate-400 transition-transform sm:block ${
                profileOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {profileOpen && (
            <div
              role="menu"
              className="absolute right-0 top-14 z-50 w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
            >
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

              <div className="p-2">
                <Link
                  href={isAdmin ? "/admin/profile" : "/profile"}
                  role="menuitem"
                  onClick={() => setProfileOpen(false)}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  <UserCheck size={18} className="text-purple-600" />
                  My Profile
                </Link>

                <div className="flex items-center gap-3 rounded-xl px-3 py-3">
                  <ShieldCheck
                    size={18}
                    className="text-purple-600"
                  />

                  <div>
                    <p className="text-sm font-medium text-slate-800">
                      {isAdmin
                        ? "Administrator Account"
                        : "Employee Account"}
                    </p>

                    <p className="text-xs text-slate-500">
                      {isAdmin
                        ? "Full access enabled"
                        : "Employee access enabled"}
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