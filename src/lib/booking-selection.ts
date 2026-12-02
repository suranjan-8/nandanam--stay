import { demoBookingGuests } from "@/config/business";
import { nights } from "./stay";

type Selection = { checkIn: string; checkOut: string; guests: string };
type Field = keyof Selection;
type Result = { ok: true; selection: { checkIn: string; checkOut: string; guests: number }; nights: number }
  | { ok: false; field: Field; message: string };

const propertyDate = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" });
export const propertyToday = () => propertyDate.format(new Date());
export const calendarDate = (iso: string) => new Date(`${iso}T00:00:00Z`);
export const formatISODate = (date: Date) => date.toISOString().slice(0, 10);

export function nextDate(iso: string, days = 1) {
  const date = calendarDate(iso);
  date.setUTCDate(date.getUTCDate() + days);
  return formatISODate(date);
}

const dateLabel = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
export const formatBookingDate = (iso: string) => dateLabel.format(calendarDate(iso));

function validDate(iso: string) {
  const date = calendarDate(iso);
  return /^\d{4}-\d{2}-\d{2}$/.test(iso) && Number.isFinite(date.getTime()) && formatISODate(date) === iso;
}

export function validateBookingSelection({ checkIn, checkOut, guests }: Selection, today = propertyToday()): Result {
  if (!validDate(checkIn) || checkIn < today) return { ok: false, field: "checkIn", message: "Choose a check-in date from today onward." };
  if (!validDate(checkOut) || checkOut <= checkIn) return { ok: false, field: "checkOut", message: "Choose a check-out date after check-in." };
  const count = Number(guests);
  if (!/^\d+$/.test(guests) || count < demoBookingGuests.min || count > demoBookingGuests.max) {
    return { ok: false, field: "guests", message: `Choose ${demoBookingGuests.min} to ${demoBookingGuests.max} guests for this preview.` };
  }
  return { ok: true, selection: { checkIn, checkOut, guests: count }, nights: nights({ checkIn, checkOut }) };
}
