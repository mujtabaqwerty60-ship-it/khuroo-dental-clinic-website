import { openingHours, type ClinicHoursEntry } from "../clinic-content";

const weekdayNames = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

function parseDateValue(dateValue: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) return null;
  const [year, month, day] = dateValue.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return date;
}

export function getDayNameForDate(dateValue: string): string {
  const date = parseDateValue(dateValue);
  return date ? weekdayNames[date.getUTCDay()] : "";
}

export function getScheduleForDate(dateValue: string): ClinicHoursEntry | null {
  const dayName = getDayNameForDate(dateValue);
  return openingHours.find(entry => entry.day === dayName) ?? null;
}

function toTimeValue(minutes: number): string {
  const hour = Math.floor(minutes / 60).toString().padStart(2, "0");
  const minute = (minutes % 60).toString().padStart(2, "0");
  return `${hour}:${minute}`;
}

export function getAppointmentSlotsForDate(dateValue: string): string[] {
  const schedule = getScheduleForDate(dateValue);
  if (schedule?.open == null || schedule.close == null) return [];

  const slots: string[] = [];
  for (let start = schedule.open; start + 30 <= schedule.close; start += 30) {
    slots.push(toTimeValue(start));
  }
  return slots;
}

export function formatAppointmentTime(timeValue: string): string {
  const [hourValue, minuteValue] = timeValue.split(":").map(Number);
  if (!Number.isFinite(hourValue) || !Number.isFinite(minuteValue)) return timeValue;
  const hour = hourValue % 12 || 12;
  const suffix = hourValue >= 12 ? "PM" : "AM";
  return `${hour}:${minuteValue.toString().padStart(2, "0")} ${suffix}`;
}

export function formatAppointmentDate(dateValue: string): string {
  const date = parseDateValue(dateValue);
  if (!date) return dateValue;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function getTodayInSopore(now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const part = (type: string) => parts.find(value => value.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}
