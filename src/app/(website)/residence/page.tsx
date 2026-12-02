import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CurtainText } from "@/components/motion/curtain-text";
import { ResidenceElevation } from "@/components/website/residence-elevation";
import { ResidenceMotion } from "@/components/website/residence-motion";
import { ResidenceSpaces } from "@/components/website/residence-spaces";
import { SpatialExplorer } from "@/components/website/spatial-explorer";
import { StayFooter } from "@/components/website/stay-footer";
import { StayNavigation } from "@/components/website/stay-navigation";
import { property } from "@/data/property";
import styles from "@/components/website/residence.module.css";

export const metadata: Metadata = {
  title: "The Residence | Nandanam Stay",
  description: "Explore the architecture, spaces and verandah of Nandanam Stay, a private family residence in Palakkad, Kerala.",
};

const propertyImages = "/images/property/spatial-explorer";

export default function Page() {
  return (
    <div id="top" tabIndex={-1}>
      <StayNavigation appearance="residence" />
      <ResidenceMotion>
        <div className={styles.container}>
          <section className={styles.arrival} aria-labelledby="residence-title">
            <div className={styles.arrivalCopy}>
              <p className={styles.label}>The Residence</p>
              <CurtainText as="h1" id="residence-title" className={styles.title} lines={["A place", "to belong."]} trigger="entrance" />
              <p>A private family residence rooted in the everyday life and architectural character of Kerala.</p>
              <a className={styles.textLink} href="#residence-spaces" data-discover-spaces="">Discover the Spaces <ArrowUpRight aria-hidden="true" /></a>
            </div>
            <figure className={styles.arrivalPhoto} data-residence-arrival="">
              <div className={styles.photoMotion} data-residence-parallax="">
                <Image src={`${propertyImages}/verandah.webp`} alt="Sunlit columns and steps on the front verandah at Nandanam Stay" fill sizes="(max-width: 760px) 92vw, 62vw" preload />
              </div>
            </figure>
          </section>

          <section className={styles.overview} aria-label="Residence overview">
            <dl className={styles.facts}>
              {[["Residence", 1], ["Floors", 2], ["Bedrooms", property.bedrooms]].map(([label, count]) => (
                <div key={label}><dt>{label}</dt><dd>{String(count).padStart(2, "0")}</dd></div>
              ))}
            </dl>
            <ResidenceElevation />
          </section>

          <section className={styles.character} aria-labelledby="residence-character-title">
            <figure className={styles.columnPhoto} data-residence-reveal="">
              <Image src={`${propertyImages}/verandah.webp`} alt="Close view of the round verandah columns and stone-clad wall" fill sizes="(max-width: 760px) 52vw, 32vw" />
            </figure>
            <div className={styles.characterCopy}>
              <p className={styles.label}>Architecture</p>
              <CurtainText id="residence-character-title" className={styles.sectionTitle} lines={["The character", "of a Kerala home."]} />
              <p>A tiered tiled roof and a central gable sit above the covered front verandah. Rounded columns and stone cladding frame the steps to the entrance.</p>
            </div>
            <figure className={styles.roofPhoto} data-residence-reveal="">
              <Image src={`${propertyImages}/exterior.webp`} alt="Detail of the tiled roof and decorative central gable above the entrance" fill sizes="(max-width: 760px) 39vw, 28vw" />
            </figure>
          </section>

          <ResidenceSpaces />
        </div>

        <SpatialExplorer presentation="residence" />

        <section className={styles.outdoor} aria-labelledby="residence-outdoor-title">
          <div className={styles.outdoorPhoto} data-residence-parallax="">
            <Image src={`${propertyImages}/exterior.webp`} alt="The planted forecourt and covered verandah of Nandanam Stay" fill sizes="100vw" />
          </div>
          <div className={styles.outdoorContent}>
            <div>
              <p className={styles.label}>Outdoor Living</p>
              <CurtainText id="residence-outdoor-title" className={styles.sectionTitle} lines={["Garden, Verandah", "and Beyond."]} />
              <p>A covered verandah looks onto the tiled forecourt. A separate garden photograph is pending.</p>
            </div>
            <Link className={styles.outdoorLink} href="/#stay-amenities">Explore Outdoors <ArrowUpRight aria-hidden="true" /></Link>
          </div>
        </section>

        <section className={`${styles.container} ${styles.invitation}`} aria-labelledby="residence-invitation-title">
          <div>
            <p className={styles.label}>Stay at Nandanam</p>
            <CurtainText id="residence-invitation-title" className={styles.sectionTitle} lines={["Make it your own."]} />
            <p>Choose an individual room or plan a stay in the entire residence.</p>
          </div>
          <div className={styles.invitationActions}>
            <Link className={styles.textLink} href="/rooms">Rooms &amp; Accommodation <ArrowUpRight aria-hidden="true" /></Link>
            <Link className={styles.book} href="/booking">Plan Your Stay <ArrowUpRight aria-hidden="true" /></Link>
          </div>
        </section>
      </ResidenceMotion>
      <StayFooter year={new Date().getFullYear()} />
    </div>
  );
}
