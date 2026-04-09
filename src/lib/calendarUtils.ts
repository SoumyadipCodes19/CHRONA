export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

export function getFirstDayOfWeek(year: number, month: number): number {
  return new Date(year, month, 1).getDay();
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function isInRange(date: Date, start: Date | null, end: Date | null): boolean {
  if (!start || !end) return false;
  const s = start < end ? start : end;
  const e = start < end ? end : start;
  return date > s && date < e;
}

export function isRangeStart(date: Date, start: Date | null, end: Date | null): boolean {
  if (!start) return false;
  if (!end) return isSameDay(date, start);
  return isSameDay(date, start < end ? start : end);
}

export function isRangeEnd(date: Date, start: Date | null, end: Date | null): boolean {
  if (!start || !end) return false;
  return isSameDay(date, start < end ? end : start);
}

export function formatDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function formatMonthKey(year: number, month: number): string {
  return `${year}-${String(month + 1).padStart(2, "0")}`;
}

export function formatRangeKey(start: Date | null, end: Date | null): string {
  if (!start) return "";
  if (!end) return formatDateKey(start);
  const s = start < end ? start : end;
  const e = start < end ? end : start;
  return `${formatDateKey(s)}~${formatDateKey(e)}`;
}

export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export const SEASONAL_KEYWORDS: Record<number, string> = {
  0: "winter+snow+landscape",
  1: "winter+frost+nature",
  2: "spring+cherry+blossom",
  3: "spring+flowers+meadow",
  4: "spring+garden+green",
  5: "summer+beach+ocean",
  6: "summer+sunrise+nature",
  7: "summer+forest+sunlight",
  8: "autumn+leaves+forest",
  9: "autumn+fall+colors",
  10: "autumn+misty+lake",
  11: "winter+christmas+snow",
};

export function parseTimeFromText(text: string): number {
  // Matches "10:30 AM", "1 pm", "13:00"
  const timeRegex = /\b([0-1]?[0-9]|2[0-3])(?::([0-5][0-9]))?\s*([aApP][mM])?\b/i;
  const match = text.match(timeRegex);
  if (!match) return 1440; // Default to end of day if no time found

  let hours = parseInt(match[1], 10);
  const minutes = match[2] ? parseInt(match[2], 10) : 0;
  const modifier = match[3] ? match[3].toLowerCase() : null;

  if (modifier === "pm" && hours < 12) hours += 12;
  if (modifier === "am" && hours === 12) hours = 0;

  return hours * 60 + minutes;
}

export type NoteCategory = "default" | "work" | "personal" | "important";

export interface NotePayload {
  id: string;
  text: string;
  category: NoteCategory;
  completed?: boolean;
}

export const CATEGORY_COLORS: Record<NoteCategory, string> = {
  default: "var(--accent)", // Fallback dynamic
  work: "#10b981", // Emerald green
  personal: "#3b82f6", // Blue
  important: "#ef4444" // Red
};
