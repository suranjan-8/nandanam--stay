import type { Metadata } from "next";
import { AccommodationShowcase } from "@/components/website/accommodation-showcase";
import { BookingInvitation } from "@/components/website/booking-invitation";
import { DayAtNandanam } from "@/components/website/day-at-nandanam";
import { CinematicHero } from "@/components/website/cinematic-hero";
import { LivingGallery } from "@/components/website/living-gallery";
import { LocalAtlas } from "@/components/website/local-atlas";
import { PropertyStory } from "@/components/website/property-story";
import { SpatialExplorer } from "@/components/website/spatial-explorer";
import { StayFooter } from "@/components/website/stay-footer";

export const metadata: Metadata = {
  title: "Nandanam Stay | Palakkad, Kerala",
  description: "Space to simply be. Discover Nandanam Stay in Palakkad, Kerala.",
};

export default function Page() {
  return (
    <>
      <main id="top" tabIndex={-1}>
        <CinematicHero />
        <PropertyStory />
        <AccommodationShowcase />
        <SpatialExplorer />
        <DayAtNandanam />
        <LivingGallery />
        <LocalAtlas />
        <BookingInvitation />
      </main>
      <StayFooter year={new Date().getFullYear()} />
    </>
  );
}
