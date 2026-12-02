"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { calendarDate, formatBookingDate, formatISODate, nextDate } from "@/lib/booking-selection";
import styles from "./booking-invitation.module.css";

const monthLabel = new Intl.DateTimeFormat("en-IN", { year: "numeric", month: "long", timeZone: "UTC" });
const weekdays = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const monthOf = (iso: string) => `${iso.slice(0, 7)}-01`;

function shiftMonth(iso: string, amount: number) {
  const date = calendarDate(monthOf(iso));
  date.setUTCMonth(date.getUTCMonth() + amount);
  return formatISODate(date);
}

type Props = {
  label: string;
  minimum: string;
  selected: string;
  onSelect: (day: string) => void;
  onClose: (restoreFocus: boolean) => void;
};

export function BookingCalendar({ label, minimum, selected, onSelect, onClose }: Props) {
  const initial = selected >= minimum ? selected : minimum;
  const [month, setMonth] = useState(() => monthOf(initial));
  const [cursor, setCursor] = useState(initial);
  const panel = useRef<HTMLDivElement>(null);
  const needsFocus = useRef(true);
  const start = calendarDate(month);
  const offset = (start.getUTCDay() + 6) % 7;

  useLayoutEffect(() => {
    if (!needsFocus.current) return;
    needsFocus.current = false;
    panel.current?.querySelector<HTMLButtonElement>(`[data-date="${cursor}"]`)?.focus();
  }, [cursor, month]);

  function navigateMonth(amount: number) {
    const next = shiftMonth(month, amount);
    if (next < monthOf(minimum)) return;
    needsFocus.current = amount < 0 && next === monthOf(minimum);
    setMonth(next);
    setCursor(next < minimum ? minimum : next);
  }

  function gridKeys(event: KeyboardEvent<HTMLButtonElement>, day: string) {
    const weekday = (calendarDate(day).getUTCDay() + 6) % 7;
    const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -weekday, End: 6 - weekday };
    let next: string;
    if (event.key in steps) next = nextDate(day, steps[event.key]);
    else if (event.key === "PageUp" || event.key === "PageDown") {
      const target = shiftMonth(day, event.key === "PageUp" ? -1 : 1);
      const last = nextDate(shiftMonth(target, 1), -1);
      next = nextDate(target, Math.min(Number(day.slice(-2)), Number(last.slice(-2))) - 1);
    } else return;
    event.preventDefault();
    if (next < minimum || next === cursor) return;
    needsFocus.current = true;
    setMonth(monthOf(next));
    setCursor(next);
  }

  return (
    <div
      ref={panel}
      id="stay-booking-calendar"
      className={styles.calendar}
      role="dialog"
      aria-label={`Choose ${label.toLowerCase()} date`}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          onClose(true);
        }
      }}
    >
      <div className={styles.month}>
        <button type="button" aria-label="Previous month" disabled={month <= monthOf(minimum)} onClick={() => navigateMonth(-1)}><ChevronLeft aria-hidden="true" /></button>
        <p aria-live="polite">{monthLabel.format(start)}</p>
        <button type="button" aria-label="Next month" onClick={() => navigateMonth(1)}><ChevronRight aria-hidden="true" /></button>
      </div>
      <div className={styles.calendarGrid} role="group" aria-label="Calendar days">
        {weekdays.map((day) => <span key={day} aria-hidden="true">{day}</span>)}
        {Array.from({ length: 42 }, (_, index) => {
          const day = nextDate(month, index - offset);
          if (monthOf(day) !== month) return <span key={day} aria-hidden="true" />;
          return (
            <button
              key={day}
              type="button"
              aria-label={formatBookingDate(day)}
              aria-pressed={day === selected}
              data-date={day}
              tabIndex={day === cursor ? 0 : -1}
              disabled={day < minimum}
              onKeyDown={(event) => gridKeys(event, day)}
              onClick={() => onSelect(day)}
            >{Number(day.slice(-2))}</button>
          );
        })}
      </div>
    </div>
  );
}
