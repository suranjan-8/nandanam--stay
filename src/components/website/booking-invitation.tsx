"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowUpRight, CalendarDays, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { CurtainText } from "@/components/motion/curtain-text";
import { gsap } from "@/components/motion/gsap";
import { demoBookingGuests } from "@/config/business";
import { formatBookingDate, nextDate, propertyToday, validateBookingSelection } from "@/lib/booking-selection";
import { BookingCalendar } from "./booking-calendar";
import styles from "./booking-invitation.module.css";

const heading = ["Make Yourself", "at Home."] as const;
const dates = { checkIn: "Check-in", checkOut: "Check-out" } as const;
type DateField = keyof typeof dates;
type Field = DateField | "guests";

export function BookingInvitation() {
  const router = useRouter();
  const [values, setValues] = useState({ checkIn: "", checkOut: "", guests: String(demoBookingGuests.min) });
  const [open, setOpen] = useState<DateField | null>(null);
  const [feedback, setFeedback] = useState<{ field: Field; message: string } | null>(null);
  const dateControls = useRef<HTMLDivElement>(null);
  const checkIn = useRef<HTMLButtonElement>(null);
  const checkOut = useRef<HTMLButtonElement>(null);
  const guests = useRef<HTMLSelectElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLDivElement>(null);
  const today = propertyToday();
  const checkoutMinimum = nextDate(values.checkIn >= today ? values.checkIn : today);

  useEffect(() => {
    if (!open) return;
    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && !dateControls.current?.contains(event.target)) setOpen(null);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);

  useEffect(() => {
    const frame = photo.current;
    const subject = image.current;
    if (!frame || !subject) return;
    const motion = gsap.matchMedia(frame);
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(frame, { clipPath: "inset(13% 0 0 round 40px)", opacity: 0.55 }, {
        clipPath: "inset(0% round 40px)", opacity: 1, duration: 0.85, ease: "power3.out",
        clearProps: "clipPath,opacity",
        scrollTrigger: { trigger: frame, start: "top 90%", once: true },
      });
      gsap.fromTo(subject, { yPercent: -1.8 }, {
        yPercent: 1.8, ease: "none",
        scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: true },
      });
    });
    return () => motion.revert();
  }, []);

  function closeCalendar(restoreFocus: boolean) {
    setOpen(null);
    if (restoreFocus) (open === "checkIn" ? checkIn : checkOut).current?.focus();
  }

  function selectDay(field: DateField, day: string) {
    setValues((current) => field === "checkIn"
      ? { ...current, checkIn: day, checkOut: current.checkOut > day ? current.checkOut : "" }
      : { ...current, checkOut: day });
    if (field === "checkIn" && values.checkOut && values.checkOut <= day) {
      setFeedback({ field: "checkOut", message: "Choose a new check-out date after your updated check-in." });
    } else setFeedback(null);
    closeCalendar(true);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = validateBookingSelection(values);
    if (!result.ok) {
      setFeedback(result);
      (result.field === "checkIn" ? checkIn : result.field === "checkOut" ? checkOut : guests).current?.focus();
      return;
    }
    const query = new URLSearchParams({ ...values, guests: String(result.selection.guests) });
    router.push(`/booking?${query}`);
  }

  return (
    <section className={styles.invitation} id="your-stay" aria-labelledby="your-stay-title">
      <div className={styles.container}>
        <div className={styles.kicker}>
          <span>07 / Your Stay</span>
          <span aria-hidden="true" />
          <span>Palakkad, Kerala</span>
        </div>
        <div className={styles.composition}>
          <div className={styles.copy}>
            <CurtainText id="your-stay-title" lines={heading} className={styles.heading} />
            <p className={styles.lede}>Your time. Your space. Your stay.</p>
            <form className={styles.form} action="/booking" onSubmit={submit} noValidate>
              <div ref={dateControls} className={styles.controls} onBlur={(event) => {
                if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(null);
              }}>
                {(Object.keys(dates) as DateField[]).map((field) => (
                  <button
                    key={field}
                    type="button"
                    ref={field === "checkIn" ? checkIn : checkOut}
                    className={styles.dateControl}
                    aria-haspopup="dialog"
                    aria-expanded={open === field}
                    aria-controls={open === field ? "stay-booking-calendar" : undefined}
                    aria-invalid={feedback?.field === field || undefined}
                    aria-describedby={feedback?.field === field ? "stay-booking-error" : undefined}
                    onClick={() => setOpen(open === field ? null : field)}
                  >
                    <span><span>{dates[field]}</span><strong>{values[field] ? formatBookingDate(values[field]) : "Select date"}</strong></span>
                    <CalendarDays aria-hidden="true" />
                  </button>
                ))}
                <label className={styles.guests}>
                  <span>Guests</span>
                  <select
                    ref={guests}
                    name="guests"
                    value={values.guests}
                    aria-describedby={feedback?.field === "guests" ? "stay-booking-error stay-demo-capacity" : "stay-demo-capacity"}
                    aria-invalid={feedback?.field === "guests" || undefined}
                    onFocus={() => setOpen(null)}
                    onChange={(event) => {
                      setValues({ ...values, guests: event.target.value });
                      if (feedback?.field === "guests") setFeedback(null);
                    }}
                  >
                    {Array.from({ length: demoBookingGuests.max - demoBookingGuests.min + 1 }, (_, index) => {
                      const value = demoBookingGuests.min + index;
                      return <option value={value} key={value}>{value} {value === 1 ? "guest" : "guests"}</option>;
                    })}
                  </select>
                  <ChevronDown aria-hidden="true" />
                </label>
                {open && (
                  <BookingCalendar key={open} label={dates[open]} minimum={open === "checkIn" ? today : checkoutMinimum}
                    selected={values[open]} onSelect={(day) => selectDay(open, day)} onClose={closeCalendar} />
                )}
              </div>
              <button type="submit" className={styles.cta}>Plan Your Stay <ArrowUpRight aria-hidden="true" /></button>
              {feedback && <p id="stay-booking-error" className={styles.error} role="alert">{feedback.message}</p>}
              <p id="stay-demo-capacity" className={styles.guestNote}>Preview limit {demoBookingGuests.max} guests. Property capacity is pending confirmation.</p>
            </form>
          </div>
          <div className={styles.photo} ref={photo}>
            <div className={styles.image} ref={image}>
              <Image src="/images/property/spatial-explorer/exterior.webp" alt="Nandanam Stay from the forecourt, with red tiled roofs and a pillared verandah" fill sizes="(max-width: 800px) 92vw, 52vw" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
