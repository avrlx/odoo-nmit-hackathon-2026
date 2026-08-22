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
  ...Array.from({ length: 12 }, (_, index) => ({ id: `att-aviral-${index}`, employee_id: "usr-aviral", date: dateAt(index + 1), check_in: timeAt(index + 1, 9, 4 + (index % 8)), check_out: timeAt(index + 1, 18, 2 + (index % 14)), status: "present" as const })),
  { id: "att-meera-today", employee_id: "usr-meera", date: dateAt(0), check_in: timeAt(0, 8, 58), check_out: null, status: "present" },
  { id: "att-rohan-today", employee_id: "usr-rohan", date: dateAt(0), check_in: timeAt(0, 9, 7), check_out: null, status: "present" },
  { id: "att-sara-today", employee_id: "usr-sara", date: dateAt(0), check_in: timeAt(0, 9, 12), check_out: null, status: "present" },
  { id: "att-kabir-today", employee_id: "usr-kabir", date: dateAt(0), check_in: timeAt(0, 9, 1), check_out: null, status: "present" },
  { id: "att-nisha-today", employee_id: "usr-nisha", date: dateAt(0), check_in: timeAt(0, 9, 16), check_out: null, status: "present" },
];
