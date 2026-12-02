"use client";

import { ArrowUpRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { demoBookingGuests } from "@/config/business";
import { nextDate, propertyToday, validateBookingSelection } from "@/lib/booking-selection";
import styles from "./room-detail.module.css";

type BookingField = "checkIn" | "checkOut" | "guests";

export function RoomBooking({ roomId }: { roomId: string }) {
  const router = useRouter();
  const [checkIn, setCheckIn] = useState("");
  const [feedback, setFeedback] = useState<{ field: BookingField; message: string } | null>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const result = validateBookingSelection({
      checkIn: String(data.get("checkIn") ?? ""),
      checkOut: String(data.get("checkOut") ?? ""),
      guests: String(data.get("guests") ?? ""),
    });
    if (!result.ok) {
      setFeedback(result);
      const field = form.elements.namedItem(result.field);
      if (field instanceof HTMLElement) field.focus();
      return;
    }
    const query = new URLSearchParams({
      mode: "rooms",
      room: roomId,
      checkIn: result.selection.checkIn,
      checkOut: result.selection.checkOut,
      guests: String(result.selection.guests),
    });
    router.push(`/booking?${query}`);
  }

  function feedbackFor(field: BookingField) {
    return feedback?.field === field ? { "aria-invalid": true, "aria-describedby": "room-booking-error" } : {};
  }

  return (
    <aside id="book-this-room" className={styles.booking} aria-labelledby="room-booking-title">
      <h2 id="room-booking-title">Plan Your Stay</h2>
      <form action="/booking" onSubmit={submit} noValidate>
        <input type="hidden" name="mode" value="rooms" />
        <input type="hidden" name="room" value={roomId} />
        <div className={styles.dateFields}>
          <label>Check-in
            <input
              name="checkIn"
              type="date"
              required
              {...feedbackFor("checkIn")}
              onFocus={(event) => { event.currentTarget.min = propertyToday(); }}
              onChange={(event) => {
                setCheckIn(event.target.value);
                setFeedback(null);
              }}
            />
          </label>
          <label>Check-out
            <input
              name="checkOut"
              type="date"
              required
              {...feedbackFor("checkOut")}
              onFocus={(event) => {
                const today = propertyToday();
                event.currentTarget.min = nextDate(checkIn > today ? checkIn : today);
              }}
              onChange={() => setFeedback(null)}
            />
          </label>
        </div>
        <label>Guests
          <select name="guests" defaultValue={demoBookingGuests.min} aria-describedby="room-guest-note" {...feedbackFor("guests")} onChange={() => setFeedback(null)}>
            {Array.from({ length: demoBookingGuests.max - demoBookingGuests.min + 1 }, (_, index) => {
              const guests = demoBookingGuests.min + index;
              return <option key={guests} value={guests}>{guests} {guests === 1 ? "guest" : "guests"}</option>;
            })}
          </select>
        </label>
        {feedback && <p className={styles.error} id="room-booking-error" role="alert">{feedback.message}</p>}
        <button type="submit" className={styles.bookButton}>Book This Room <ArrowUpRight size={16} aria-hidden="true" /></button>
        <p className={styles.bookingNote} id="room-guest-note">Booking preview. Guest options are for demonstration. Room capacity awaits confirmation.</p>
      </form>
    </aside>
  );
}
