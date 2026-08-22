export interface Holiday {
  id: string;
  name: string;
  date: string;
  type: "national" | "company";
}

const localDate = (daysFromToday: number) => {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

export const holidays: Holiday[] = [
  { id: "holiday-1", name: "Onam", date: localDate(5), type: "national" },
  { id: "holiday-2", name: "Founders’ Day", date: localDate(18), type: "company" },
  { id: "holiday-3", name: "Gandhi Jayanti", date: localDate(41), type: "national" },
];
