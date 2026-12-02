"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { accommodationLabels, readAccommodation } from "@/data/property/accommodation";
import { formatBookingDate, validateBookingSelection } from "@/lib/booking-selection";

export function BookingSelectionSummary() {
  const parameters = useSearchParams();
  const fields = ["checkIn", "checkOut", "guests"] as const;
  const hasDates = fields.some((field) => parameters.has(field));
  const accommodation = readAccommodation(parameters);
  if (!hasDates && accommodation.kind === "absent") {
    return (
      <Button asChild className="mt-6">
        <Link href="/#your-stay">Choose dates and guests</Link>
      </Button>
    );
  }

  function read(field: typeof fields[number]) {
    const values = parameters.getAll(field);
    return values.length === 1 ? values[0] : "";
  }

  const result = validateBookingSelection({ checkIn: read("checkIn"), checkOut: read("checkOut"), guests: read("guests") });
  const back = accommodation.kind === "valid"
    ? accommodation.room
      ? { href: `/rooms/${accommodation.room.slug}`, label: `Return to ${accommodation.room.name}` }
      : accommodation.mode === "residence"
        ? { href: "/rooms#entire-residence", label: "Return to the entire residence" }
        : { href: "/rooms", label: "Return to Rooms & Accommodation" }
    : hasDates && accommodation.kind === "absent"
      ? { href: "/#your-stay", label: "Return to the stay planner" }
      : { href: "/rooms", label: "Return to Rooms & Accommodation" };

  return (
    <section className="mt-8 max-w-2xl border-t border-line pt-5" aria-labelledby="booking-preview-selection">
      <h2 id="booking-preview-selection" className="font-editorial text-3xl text-forest">Your preview selection</h2>
      {accommodation.kind === "valid" && (
        <p className="mt-3 text-sm"><span className="text-muted">Accommodation</span>{" "}<strong>{accommodation.room?.name ?? accommodationLabels[accommodation.mode]}</strong></p>
      )}
      {accommodation.kind === "invalid" && (
        <p className="mt-3 text-sm">That accommodation selection is unavailable in this preview. <Link href="/rooms" className="underline">Choose your stay</Link></p>
      )}
      {hasDates && (result.ok ? (
        <dl className="mt-4 grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
          <div><dt className="text-muted">Check-in</dt><dd className="font-semibold">{formatBookingDate(result.selection.checkIn)}</dd></div>
          <div><dt className="text-muted">Check-out</dt><dd className="font-semibold">{formatBookingDate(result.selection.checkOut)}</dd></div>
          <div><dt className="text-muted">Guests</dt><dd className="font-semibold">{result.selection.guests}</dd></div>
          <div><dt className="text-muted">Nights</dt><dd className="font-semibold">{result.nights}</dd></div>
        </dl>
      ) : <p className="mt-3 text-sm">{result.message}</p>)}
      <Link href={back.href} className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold underline">{back.label}</Link>
    </section>
  );
}
