"use client";

import { useEffect, useRef, useState } from "react";
import { Bell, CalendarDays, Menu } from "lucide-react";

interface HeaderProps {
  title: string;
  onMenuClick: () => void;
  userName?: string;
  userRole?: string;
}

const notifications = [
  {
    id: 1,
    title: "Leave request update",
    message: "Your leave request has been reviewed.",
    time: "Today",
  },
  {
    id: 2,
    title: "Attendance reminder",
    message: "Don't forget to check in for today.",
    time: "Today",
  },
  {
    id: 3,
    title: "Payroll available",
    message: "Your latest payroll record is available.",
    time: "Yesterday",
  },
];

export function Header({
  title,
  onMenuClick,
  userName = "Aviral Singh",
  userRole = "Employee",
}: HeaderProps) {
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [readNotifications, setReadNotifications] = useState<number[]>([]);
  const notificationRef = useRef<HTMLDivElement>(null);

  const initials = userName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const date = new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "2-digit",
    month: "short",
  }).format(new Date());

  const unreadCount = notifications.filter(
    (notification) => !readNotifications.includes(notification.id)
  ).length;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target as Node)
      ) {
        setNotificationsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const markAsRead = (id: number) => {
    setReadNotifications((current) =>
      current.includes(id) ? current : [...current, id]
    );
  };

  const markAllAsRead = () => {
    setReadNotifications(notifications.map((notification) => notification.id));
  };

  return (
    <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-slate-200/80 bg-[#f6f5f1]/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          aria-label="Open navigation"
          className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 hover:bg-slate-50 lg:hidden"
          onClick={onMenuClick}
        >
          <Menu size={21} />
        </button>

        <h1 className="truncate text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-3 sm:gap-5">
        <div className="hidden items-center gap-2 text-sm font-medium text-slate-500 md:flex">
          <CalendarDays size={17} />
          {date}
        </div>

        {/* Notifications */}
        <div className="relative" ref={notificationRef}>
          <button
            type="button"
            aria-label="Notifications"
            aria-expanded={notificationsOpen}
            onClick={() => setNotificationsOpen((open) => !open)}
            className="relative rounded-xl p-2.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
          >
            <Bell size={20} />

            {unreadCount > 0 && (
              <span className="absolute right-2 top-2 flex h-2 w-2 rounded-full bg-purple-500 ring-2 ring-white" />
            )}
          </button>

          {notificationsOpen && (
            <div className="absolute right-0 top-14 z-50 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl sm:w-96">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <div>
                  <h2 className="text-sm font-bold text-slate-900">Notifications</h2>
                  <p className="text-xs text-slate-500">
                    {unreadCount > 0
                      ? `${unreadCount} unread notification${unreadCount > 1 ? "s" : ""}`
                      : "You're all caught up"}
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

              <div className="max-h-80 overflow-y-auto">
                {notifications.length > 0 ? (
                  notifications.map((notification) => {
                    const isRead = readNotifications.includes(notification.id);

                    return (
                      <button
                        key={notification.id}
                        type="button"
                        onClick={() => markAsRead(notification.id)}
                        className={`flex w-full gap-3 border-b border-slate-100 px-4 py-3 text-left transition last:border-b-0 hover:bg-slate-50 ${
                          !isRead ? "bg-purple-50/40" : "bg-white"
                        }`}
                      >
                        <div className="mt-1.5 flex h-2.5 w-2.5 shrink-0 items-center justify-center">
                          {!isRead && <span className="h-2 w-2 rounded-full bg-purple-500" />}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <p
                              className={`text-sm ${
                                isRead
                                  ? "font-medium text-slate-700"
                                  : "font-semibold text-slate-900"
                              }`}
                            >
                              {notification.title}
                            </p>

                            <span className="shrink-0 text-[11px] text-slate-400">
                              {notification.time}
                            </span>
                          </div>

                          <p className="mt-1 text-xs leading-5 text-slate-500">
                            {notification.message}
                          </p>
                        </div>
                      </button>
                    );
                  })
                ) : (
                  <div className="px-4 py-8 text-center">
                    <Bell className="mx-auto mb-2 text-slate-300" size={24} />
                    <p className="text-sm font-medium text-slate-600">No notifications</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="h-8 w-px bg-slate-200" />

        {/* User */}
        <div className="h-8 w-px bg-slate-200" />

        {/* User */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100 text-sm font-bold text-purple-700 ring-2 ring-white shadow-sm">
            {initials}
          </div>

          <div className="hidden text-left sm:block">
            <p className="text-sm font-semibold leading-5 text-slate-800">
              {userName}
            </p>
            <p className="text-xs text-slate-500">{userRole}</p>
          </div>
        </div>
      </div>
    </header>
  );
}