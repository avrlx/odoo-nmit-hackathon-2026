import type { Attendance } from "@/lib/types";

const dateAt = (daysAgo: number) => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString().slice(0, 10);
};

const timeAt = (daysAgo: number, hour: number, minute: number) => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
};

export const attendance: Attendance[] = [
  // =========================
  // TODAY
  // =========================

  {
    id: "att-meera-today",
    employee_id: "usr-meera",
    date: dateAt(0),
    check_in: timeAt(0, 8, 58),
    check_out: null,
    status: "present",
  },
  {
    id: "att-rohan-today",
    employee_id: "usr-rohan",
    date: dateAt(0),
    check_in: timeAt(0, 9, 7),
    check_out: null,
    status: "present",
  },
  {
    id: "att-sara-today",
    employee_id: "usr-sara",
    date: dateAt(0),
    check_in: timeAt(0, 9, 12),
    check_out: null,
    status: "present",
  },
  {
    id: "att-kabir-today",
    employee_id: "usr-kabir",
    date: dateAt(0),
    check_in: timeAt(0, 9, 1),
    check_out: null,
    status: "present",
  },
  {
    id: "att-nisha-today",
    employee_id: "usr-nisha",
    date: dateAt(0),
    check_in: timeAt(0, 9, 16),
    check_out: null,
    status: "present",
  },

  // Aviral is on approved leave today
  {
    id: "att-aviral-today",
    employee_id: "usr-aviral",
    date: dateAt(0),
    check_in: null,
    check_out: null,
    status: "leave",
  },

  // Arjun is absent today
  {
    id: "att-arjun-today",
    employee_id: "usr-arjun",
    date: dateAt(0),
    check_in: null,
    check_out: null,
    status: "absent",
  },

  // =========================
  // YESTERDAY
  // =========================

  {
    id: "att-aviral-1",
    employee_id: "usr-aviral",
    date: dateAt(1),
    check_in: timeAt(1, 9, 4),
    check_out: timeAt(1, 18, 8),
    status: "present",
  },
  {
    id: "att-meera-1",
    employee_id: "usr-meera",
    date: dateAt(1),
    check_in: timeAt(1, 8, 58),
    check_out: timeAt(1, 17, 55),
    status: "present",
  },
  {
    id: "att-rohan-1",
    employee_id: "usr-rohan",
    date: dateAt(1),
    check_in: timeAt(1, 9, 7),
    check_out: timeAt(1, 18, 10),
    status: "present",
  },
  {
    id: "att-sara-1",
    employee_id: "usr-sara",
    date: dateAt(1),
    check_in: timeAt(1, 9, 12),
    check_out: timeAt(1, 18, 2),
    status: "present",
  },
  {
    id: "att-kabir-1",
    employee_id: "usr-kabir",
    date: dateAt(1),
    check_in: timeAt(1, 9, 1),
    check_out: timeAt(1, 18, 12),
    status: "present",
  },
  {
    id: "att-nisha-1",
    employee_id: "usr-nisha",
    date: dateAt(1),
    check_in: timeAt(1, 9, 16),
    check_out: timeAt(1, 18, 4),
    status: "present",
  },
  {
    id: "att-arjun-1",
    employee_id: "usr-arjun",
    date: dateAt(1),
    check_in: null,
    check_out: null,
    status: "absent",
  },

  // =========================
  // 2 DAYS AGO
  // =========================

  {
    id: "att-aviral-2",
    employee_id: "usr-aviral",
    date: dateAt(2),
    check_in: timeAt(2, 9, 11),
    check_out: timeAt(2, 18, 14),
    status: "present",
  },
  {
    id: "att-meera-2",
    employee_id: "usr-meera",
    date: dateAt(2),
    check_in: timeAt(2, 9, 2),
    check_out: timeAt(2, 18, 1),
    status: "present",
  },
  {
    id: "att-rohan-2",
    employee_id: "usr-rohan",
    date: dateAt(2),
    check_in: timeAt(2, 9, 20),
    check_out: timeAt(2, 13, 5),
    status: "half_day",
  },
  {
    id: "att-sara-2",
    employee_id: "usr-sara",
    date: dateAt(2),
    check_in: timeAt(2, 9, 5),
    check_out: timeAt(2, 18, 10),
    status: "present",
  },
  {
    id: "att-kabir-2",
    employee_id: "usr-kabir",
    date: dateAt(2),
    check_in: timeAt(2, 9, 14),
    check_out: timeAt(2, 18, 5),
    status: "present",
  },
  {
    id: "att-nisha-2",
    employee_id: "usr-nisha",
    date: dateAt(2),
    check_in: null,
    check_out: null,
    status: "leave",
  },
  {
    id: "att-arjun-2",
    employee_id: "usr-arjun",
    date: dateAt(2),
    check_in: timeAt(2, 8, 55),
    check_out: timeAt(2, 17, 50),
    status: "present",
  },

  // =========================
  // 3 DAYS AGO
  // =========================

  {
    id: "att-aviral-3",
    employee_id: "usr-aviral",
    date: dateAt(3),
    check_in: timeAt(3, 9, 8),
    check_out: timeAt(3, 18, 6),
    status: "present",
  },
  {
    id: "att-meera-3",
    employee_id: "usr-meera",
    date: dateAt(3),
    check_in: timeAt(3, 9, 0),
    check_out: timeAt(3, 17, 58),
    status: "present",
  },
  {
    id: "att-rohan-3",
    employee_id: "usr-rohan",
    date: dateAt(3),
    check_in: null,
    check_out: null,
    status: "absent",
  },
  {
    id: "att-sara-3",
    employee_id: "usr-sara",
    date: dateAt(3),
    check_in: timeAt(3, 9, 10),
    check_out: timeAt(3, 18, 3),
    status: "present",
  },
  {
    id: "att-kabir-3",
    employee_id: "usr-kabir",
    date: dateAt(3),
    check_in: timeAt(3, 9, 4),
    check_out: timeAt(3, 18, 9),
    status: "present",
  },
  {
    id: "att-nisha-3",
    employee_id: "usr-nisha",
    date: dateAt(3),
    check_in: timeAt(3, 9, 13),
    check_out: timeAt(3, 18, 2),
    status: "present",
  },
  {
    id: "att-arjun-3",
    employee_id: "usr-arjun",
    date: dateAt(3),
    check_in: timeAt(3, 9, 6),
    check_out: timeAt(3, 18, 1),
    status: "present",
  },

  // =========================
  // 4 DAYS AGO
  // =========================

  {
    id: "att-aviral-4",
    employee_id: "usr-aviral",
    date: dateAt(4),
    check_in: timeAt(4, 9, 2),
    check_out: timeAt(4, 18, 4),
    status: "present",
  },
  {
    id: "att-meera-4",
    employee_id: "usr-meera",
    date: dateAt(4),
    check_in: timeAt(4, 9, 6),
    check_out: timeAt(4, 18, 0),
    status: "present",
  },
  {
    id: "att-rohan-4",
    employee_id: "usr-rohan",
    date: dateAt(4),
    check_in: timeAt(4, 9, 9),
    check_out: timeAt(4, 18, 7),
    status: "present",
  },
  {
    id: "att-sara-4",
    employee_id: "usr-sara",
    date: dateAt(4),
    check_in: timeAt(4, 9, 18),
    check_out: timeAt(4, 13, 20),
    status: "half_day",
  },
  {
    id: "att-kabir-4",
    employee_id: "usr-kabir",
    date: dateAt(4),
    check_in: null,
    check_out: null,
    status: "leave",
  },
  {
    id: "att-nisha-4",
    employee_id: "usr-nisha",
    date: dateAt(4),
    check_in: timeAt(4, 9, 3),
    check_out: timeAt(4, 18, 8),
    status: "present",
  },
  {
    id: "att-arjun-4",
    employee_id: "usr-arjun",
    date: dateAt(4),
    check_in: timeAt(4, 9, 12),
    check_out: timeAt(4, 18, 5),
    status: "present",
  },
];