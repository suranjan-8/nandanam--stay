import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Bath, Coffee, Leaf, Snowflake, Wifi } from "lucide-react";
import { CurtainText } from "@/components/motion/curtain-text";
import { AmenitiesExplorer } from "@/components/website/amenities-explorer";
import { StayNavigation } from "@/components/website/stay-navigation";
import { StayFooter } from "@/components/website/stay-footer";
import { guestFacilities } from "@/data/property/amenities";
import styles from "@/components/website/amenities.module.css";

export const metadata: Metadata = {
  title: "Amenities | Nandanam Stay",
  description: "Discover the indoor and outdoor spaces at Nandanam Stay, from the library and living hall to the garden and front verandah.",
};

const guestIcons = { wifi: Wifi, air: Snowflake, water: Bath, tea: Coffee, towels: Bath };

export default function Page() {
  return (
    <div id="top" tabIndex={-1}>
      <StayNavigation appearance="amenities" />
      <main id="main" className={styles.page} tabIndex={-1}>
        <AmenitiesExplorer hero={
          <section className={`${styles.container} ${styles.hero}`} aria-labelledby="amenities-title">
            <div className={styles.heroCopy}>
              <p className={styles.label}>Amenities</p>
              <CurtainText as="h1" id="amenities-title" className={styles.heroTitle}
                lines={["Everything", "you need.", "Nothing unnecessary."]} trigger="entrance" />
              <p>Thoughtfully curated amenities for a comfortable, connected and peaceful stay.</p>
            </div>
            <svg className={styles.mask} width="0" height="0" aria-hidden="true" focusable="false">
              <defs>
                <clipPath id="amenities-hero-curve" clipPathUnits="objectBoundingBox">
                  <path d="M .225 0 H 1 V 1 H 0 C .064 .86 .091 .68 .091 .40 V .31 C .091 .121 .149 0 .225 0 Z" />
                </clipPath>
              </defs>
            </svg>
            <figure className={styles.heroPhoto}>
              <div className={styles.heroReveal} data-amenities-reveal="">
                <div className={styles.heroImage} data-amenities-hero-image="">
                  <Image src="/images/illustrative/amenities/detail.webp" alt="An illustrative architectural detail with a ceramic vase and books by timber doors" fill
                    sizes="(max-width: 700px) 92vw, 62vw" preload />
                </div>
              </div>
              <figcaption className={styles.heroCredit}>Illustrative imagery</figcaption>
            </figure>
          </section>
        } />

        <section className={`${styles.container} ${styles.guest}`} aria-labelledby="amenity-guest-title">
          <div>
            <p className={styles.label}>Guest Access</p>
            <CurtainText id="amenity-guest-title" className={styles.sectionTitle} lines={["Stay with ease."]} />
            <p>Confirm the arrangements for your stay with the owner.</p>
          </div>
          {guestFacilities.length > 0 ? (
            <ul className={styles.facilities}>
              {guestFacilities.map(({ id, name, icon, access, accommodation }) => {
                const Icon = guestIcons[icon];
                return (
                  <li key={id}>
                    <Icon size={28} aria-hidden="true" /><strong>{name}</strong><span>{access}</span>
                    {accommodation !== "both" && <small>{accommodation === "individual-rooms" ? "Individual rooms" : "Entire residence"}</small>}
                  </li>
                );
              })}
            </ul>
          ) : <p className={styles.pending}>Everyday facilities and accommodation-specific access await owner confirmation.</p>}
        </section>

        <section className={`${styles.container} ${styles.invitation}`} aria-label="Booking invitation">
          <Leaf size={32} strokeWidth={1.35} aria-hidden="true" />
          <p>Experience the comfort of Nandanam Stay.</p>
          <Link href="/booking">Book Your Stay <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </section>
      </main>
      <StayFooter year={new Date().getFullYear()} />
    </div>
  );
}
