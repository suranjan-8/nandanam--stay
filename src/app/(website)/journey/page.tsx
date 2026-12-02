import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowUp, ArrowUpRight } from "lucide-react";
import { CurtainText } from "@/components/motion/curtain-text";
import { JourneyFrame } from "@/components/website/journey-frame";
import { JourneyMotion } from "@/components/website/journey-motion";
import { JourneyStays } from "@/components/website/journey-stays";
import { countryside } from "@/data/property/palakkad-journey";
import styles from "@/components/website/journey.module.css";

export const metadata: Metadata = {
  title: "The Nandanam Journey | Nandanam Stay",
  description: "A journey through a private Kerala residence, its spaces and its setting in Palakkad.",
};

export default function JourneyPage() {
  return (
    <JourneyMotion className={styles.page}>
      <header className={styles.navigation}>
        <Link href="/" className={styles.seal} aria-label="Nandanam Stay home"><span aria-hidden="true">N<span>S</span></span></Link>
        <nav aria-label="Journey navigation">
          <a href="#journey-accommodation">Accommodation</a>
          <a href="#journey-invitation">Skip to stay</a>
        </nav>
      </header>
      <aside className={styles.rail} aria-hidden="true">
        <span data-journey-number>00</span><div><i data-journey-progress /></div><span>Scroll</span>
      </aside>
      <main id="journey-top">
        <section className={styles.opening} aria-labelledby="journey-title" data-journey-opening>
          <div className={styles.aperture} data-journey-aperture><JourneyFrame id="opening" /></div>
          <div className={styles.openingType}>
            <p className={styles.label}>Palakkad, Kerala</p>
            <CurtainText as="h1" id="journey-title" lines={["The Nandanam", { text: "Journey", italic: true }]} trigger="entrance" />
          </div>
          <a href="#journey-approach" className={styles.begin}>Begin the journey <ArrowDown size={18} aria-hidden="true" /></a>
        </section>

        <section id="journey-approach" tabIndex={-1} className={styles.approach} aria-labelledby="approach-title">
          <JourneyFrame id="approachWide" className={styles.approachWide} />
          <JourneyFrame id="approachDetail" className={styles.approachDetail} />
          <div className={styles.approachCopy}>
            <p className={styles.label}>The Living Residence</p>
            <CurtainText id="approach-title" lines={["A Kerala home.", "A quieter pace."]} />
            <p>Five bedrooms and shared spaces in one private family residence.</p>
          </div>
        </section>

        <section className={styles.passage} id="journey-arrival" tabIndex={-1} aria-label="From the forecourt to Palakkad" data-journey-passage>
          <div className={styles.stage} data-journey-stage>
            <div className={styles.track} data-journey-track>
              <JourneyFrame id="canopy" className={styles.conceptCanopy} />
              <JourneyFrame id="sharedSprig" className={styles.sharedSprig} />
              <JourneyFrame id="locationCanopy" className={styles.locationCanopy} />
              <article className={styles.concept} id="bougainvillea">
                <div className={styles.conceptCopy} data-journey-drift>
                  <p className={styles.label}>01 / The approach</p>
                  <h2>A home at the<br />pace of <em>Kerala.</em></h2>
                  <p>In Palakkad, a private family residence makes room for long conversations, quiet mornings and time together.</p>
                  <span className={styles.conceptDivider} aria-hidden="true">
                    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor">
                      <path d="M16 16C5 5 16-4 19 4c2 4-1 9-3 12Zm0 0c11-11 20 0 12 3-4 2-9-1-12-3Zm0 0c11 11 0 20-3 12-2-4 1-9 3-12Zm0 0C5 27-4 16 4 13c4-2 9 1 12 3Z" />
                    </svg>
                  </span>
                </div>
              </article>

              <article className={styles.threshold}>
                <div className={styles.portrait} data-journey-portrait><JourneyFrame id="verandah" /></div>
                <div className={styles.thresholdType} data-journey-drift>
                  <p className={styles.label}>02 / The threshold</p>
                  <h2 aria-label="Under the tiled roof"><span>Under</span><span>the tiled</span><em>roof.</em></h2>
                </div>
                <div className={styles.thresholdNote} data-journey-note>
                  <p>The stepped roof and carved gable mark the entrance. A few steps bring you from the open forecourt into shade.</p>
                  <Link className={styles.textLink} href="/residence" prefetch={false}>Explore the Residence <ArrowUpRight size={15} aria-hidden="true" /></Link>
                </div>
              </article>

              <article className={styles.location}>
                <div className={styles.locationCopy} data-journey-drift>
                  <p className={styles.label}>03 / Beyond Nandanam</p>
                  <h2>Palakkad,<br /><em>just beyond.</em></h2>
                </div>
                <div className={styles.routeLine} data-journey-note>
                  <span>Palakkad Fort</span>
                  <span>Kalpathy</span>
                  <Link href="/explore#district-atlas" prefetch={false}>Explore Palakkad <ArrowUpRight size={14} aria-hidden="true" /></Link>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className={styles.landscape} aria-labelledby="journey-location-title">
          <JourneyFrame id="locationWide" className={styles.landscapeWide} />
          <JourneyFrame id="cloudFar" className={styles.cloudFar} />
          <JourneyFrame id="cloudMiddle" className={styles.cloudMiddle} />
          <JourneyFrame id="cloudNear" className={styles.cloudNear} />
          <div className={styles.landscapeCopy}>
            <p className={styles.label}>The local landscape</p>
            <CurtainText id="journey-location-title" lines={["A little further."]} />
            <Link className={styles.textLink} href="/explore" prefetch={false}>Open the Palakkad guide <ArrowUpRight size={15} aria-hidden="true" /></Link>
          </div>
          <p className={styles.landscapeCredit}>
            <a href={`https://commons.wikimedia.org/wiki/File:${countryside.photo.file}`} target="_blank" rel="noopener noreferrer">{countryside.photo.author}</a>
            {" · "}<a href={`https://creativecommons.org/licenses/${countryside.photo.license}/`} target="_blank" rel="noopener noreferrer">CC {countryside.photo.license.replace("/", " ").toUpperCase()}</a>
            {" · Cropped with mist overlay"}
          </p>
        </section>

        <section className={styles.accommodation} id="journey-accommodation" tabIndex={-1} aria-labelledby="journey-rooms-title">
          <p className={styles.label}>Rooms &amp; accommodation</p>
          <CurtainText id="journey-rooms-title" lines={["Stay your way."]} />
          <JourneyStays />
        </section>
        <div className={styles.botanicalBoundary} data-journey-botanical-boundary>
          <JourneyFrame id="roomsSprig" className={styles.roomsSprig} />
        </div>

        <section className={styles.lifestyle} aria-labelledby="journey-life-title">
          <JourneyFrame id="gathering" className={styles.gathering} />
          <div className={styles.lifeCopy}>
            <p className={styles.label}>Life at Nandanam</p>
            <CurtainText id="journey-life-title" lines={["Places to gather.", "Room to be quiet."]} />
            <Link className={styles.textLink} href="/experiences" prefetch={false}>Explore experiences <ArrowUpRight size={15} aria-hidden="true" /></Link>
          </div>
        </section>
        <div className={styles.botanicalBoundary} data-journey-botanical-boundary>
          <JourneyFrame id="gardenSprig" className={styles.gardenSprig} />
        </div>

        <section className={styles.amenities} aria-labelledby="journey-amenities-title">
          <p className={styles.label}>Indoor &amp; outdoor living</p>
          <CurtainText id="journey-amenities-title" lines={["The space to slow down."]} />
          <div className={styles.amenityComposition}>
            <JourneyFrame id="garden" className={styles.garden} />
            <JourneyFrame id="library" className={styles.library} />
          </div>
          <p>Take a book to the verandah, spend time in the garden, or come together in the shared living and dining spaces.</p>
          <Link className={styles.textLink} href="/amenities" prefetch={false}>Explore amenities <ArrowUpRight size={15} aria-hidden="true" /></Link>
          <JourneyFrame id="interiors" className={styles.amenityWide} />
        </section>
        <div className={styles.botanicalBoundary} data-journey-botanical-boundary>
          <JourneyFrame id="architectureRight" className={styles.architectureRight} />
        </div>

        <section className={styles.architecture} aria-labelledby="journey-architecture-title">
          <CurtainText id="journey-architecture-title" lines={["Architecture"]} />
          <JourneyFrame id="architecture" className={styles.architectureFrame} />
          <div className={styles.architectureCopy}>
            <p className={styles.label}>The Residence</p>
            <p>Terracotta roofs, a carved gable and a shaded verandah are part of the character of this Kerala home.</p>
            <Link className={styles.textLink} href="/residence" prefetch={false}>See the residence <ArrowUpRight size={15} aria-hidden="true" /></Link>
          </div>
        </section>
        <div className={styles.botanicalBoundary} data-journey-botanical-boundary>
          <JourneyFrame id="architectureLeft" className={styles.architectureLow} />
        </div>

        <section className={styles.closing} aria-labelledby="journey-closing-title">
          <JourneyFrame id="invitation" className={styles.closingFrame} />
          <CurtainText id="journey-closing-title" lines={["A place to return to."]} />
        </section>
      </main>

      <footer className={styles.invitation} id="journey-invitation" aria-labelledby="journey-invitation-title" tabIndex={-1}>
        <p className={styles.label}>Nandanam Stay · Palakkad, Kerala</p>
        <CurtainText id="journey-invitation-title" lines={["Stay a little longer."]} />
        <nav aria-label="Continue exploring">
          <Link className={styles.book} href="/booking" prefetch={false}>Book Your Stay <ArrowUpRight size={16} aria-hidden="true" /></Link>
          <Link href="/contact" prefetch={false}>Contact</Link>
          <Link href="/" prefetch={false}>Return to Nandanam Stay</Link>
          <a href="#journey-top">Back to top <ArrowUp size={15} aria-hidden="true" /></a>
        </nav>
      </footer>
    </JourneyMotion>
  );
}
