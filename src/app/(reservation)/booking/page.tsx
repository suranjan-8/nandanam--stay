import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { StayWordmark } from "@/components/shared/stay-wordmark";
import { BookingSelectionSummary } from "./selection-summary";

export const metadata: Metadata = {
  title: "Stay Preview | Nandanam Stay",
  description: "Review your demonstration stay selection at Nandanam Stay.",
};

export default function Page() {
  return (
    <div className="page-container">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-4 text-forest">
        <StayWordmark className="flex gap-1 font-editorial text-3xl font-semibold" />
        <Link href="/rooms" className="inline-flex min-h-11 items-center text-sm font-semibold underline">Browse accommodation</Link>
      </header>
      <main id="main" tabIndex={-1} className="py-12 md:py-20">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted">Booking preview</p>
        <h1 className="mt-4 text-5xl text-forest md:text-7xl">Your stay preview.</h1>
        <p className="mt-4 max-w-xl text-muted">You can review your selections here. Reservations and payments are unavailable in this demonstration.</p>
        <Suspense>
          <BookingSelectionSummary />
        </Suspense>
      </main>
    </div>
  );
}
