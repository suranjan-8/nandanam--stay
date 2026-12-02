import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CurtainText } from "@/components/motion/curtain-text";
import { LandscapeArrival } from "@/components/website/landscape-arrival";
import { PalakkadJourney } from "@/components/website/palakkad-journey";
import { StayFooter } from "@/components/website/stay-footer";
import { StayNavigation } from "@/components/website/stay-navigation";
import { expeditionPlaces } from "@/data/property/palakkad-journey";
import styles from "@/components/website/explore-palakkad.module.css";

export const metadata: Metadata = {
  title: "Explore Palakkad | Nandanam Stay",
  description: "An illustrated journey through Palakkad’s heritage, waterfalls and countryside, with an interactive district atlas and a personal itinerary.",
};

const essentials = [
  ["When to visit", "November to February generally offers milder weather. Check local conditions when planning outdoor visits.", "https://www.keralatourism.org/faq/20-things-to-know-before-you-visit-kerala"],
  ["Getting here", "Palakkad Junction is a major rail station. Check your chosen operator for current trains or onward transport.", "https://palakkad.nic.in/en/how-to-reach/"],
  ["Forest access", "Confirm access with the forest office before setting out for Dhoni. Trail access can change with weather and local conditions.", "https://www.keralatourism.org/ecotourism/trekking-programs/trek-dhoni/17"],
  ["Local culture", "Kalpathy is known for its annual chariot festival. Check local guidance for temple visits and festival arrangements.", "https://www.keralatourism.org/districts/palakkad/"],
] as const;

export default function Page() {
  return (
    <div className={styles.page} id="top" tabIndex={-1}>
      <div className={styles.navigation} data-explore-navigation=""><StayNavigation appearance="explore" /></div>
      <main id="main" tabIndex={-1}>
        <LandscapeArrival />
        <PalakkadJourney />

        <section className={`${styles.container} ${styles.essentials}`} aria-labelledby="essentials-title">
          <div><p className={styles.label}>Before you go</p><CurtainText id="essentials-title" className={styles.heading} lines={["Local essentials"]} /></div>
          <dl>
            {essentials.map(([label, description, source]) => (
              <div key={label}><dt>{label}</dt><dd>{description} <a href={source}>Official guide <ArrowUpRight size={13} aria-hidden="true" /></a></dd></div>
            ))}
          </dl>
          <details className={styles.credits} id="explore-credits">
            <summary>Photography and map credits</summary>
            <ul>
              {expeditionPlaces.map(({ id, name, photo }) => (
                <li key={id}><a href={`https://commons.wikimedia.org/wiki/File:${photo.file}`}>{name} · {photo.author}</a>
                  {" · "}<a href={`https://creativecommons.org/licenses/${photo.license}/`}>CC {photo.license.replace("/", " ").toUpperCase()}</a></li>
              ))}
            </ul>
            <p>Destination photographs are resized and cropped for display. District boundary © <a href="https://www.geoboundaries.org/api/current/gbOpen/IND/ADM2/">geoBoundaries · Pathways Data · LGD</a> (<a href="https://opendatacommons.org/licenses/odbl/1-0/">ODbL 1.0</a>). Terrain <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">Mapzen · USGS SRTM</a>. <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>.</p>
          </details>
        </section>

        <section className={styles.closing} aria-labelledby="return-to-nandanam-title">
          <Image src="/images/property/spatial-explorer/exterior.webp" alt="The tiled roofs, verandah and forecourt of Nandanam Stay" fill sizes="100vw" />
          <div className={`${styles.container} ${styles.closingCopy}`}>
            <p className={styles.label}>Return to Nandanam</p>
            <CurtainText id="return-to-nandanam-title" className={styles.heading} lines={["Stay closer to Palakkad."]} />
            <p>Return to the covered verandah after a day out in the district.</p>
            <Link href="/booking">Book Your Stay <ArrowUpRight aria-hidden="true" size={16} /></Link>
          </div>
        </section>
      </main>
      <StayFooter year={new Date().getFullYear()} />
    </div>
  );
}
