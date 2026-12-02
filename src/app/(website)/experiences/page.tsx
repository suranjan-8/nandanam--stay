import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CurtainText } from "@/components/motion/curtain-text";
import { ExperienceMotion } from "@/components/website/experience-motion";
import { OrganicExperiencePhoto } from "@/components/website/organic-experience-photo";
import { StayNavigation } from "@/components/website/stay-navigation";
import { StayFooter } from "@/components/website/stay-footer";
import { livingPath, pathHero, pathInvitation } from "@/data/property/experiences";
import styles from "@/components/website/experiences-page.module.css";

export const metadata: Metadata = {
  title: "Experiences | Nandanam Stay",
  description: "An editorial journey through the landscapes, flavours and everyday rhythms of Palakkad.",
};

const segments = livingPath.slice(1);

export default function Page() {
  return (
    <div className={styles.page} id="top" tabIndex={-1}>
      <div className={styles.navigation}><StayNavigation appearance="experiences" /></div>
      <ExperienceMotion>
        <section data-experience-hero="" className={styles.hero} aria-labelledby="experiences-title">
          <div className={styles.heroFrame}>
            <div className={styles.heroPhoto} data-experience-hero-photo="">
              <Image src={pathHero.src} alt={pathHero.alt} fill sizes="100vw" preload />
            </div>
          </div>
          <div className={styles.heroShade} aria-hidden="true" />
          <div className={`${styles.container} ${styles.heroContent}`}>
            <p className={styles.label}>Experiences</p>
            <CurtainText as="h1" id="experiences-title" lines={["More than", "a stay."]} className={styles.heroTitle} trigger="entrance" />
            <p className={styles.heroLede}>A few unhurried experiences that bring you closer to the place, its people and its everyday rhythm.</p>
          </div>
          <p className={styles.heroCredit}>Illustrative imagery</p>
          <svg className={styles.shore} viewBox="0 0 1440 130" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <path d="M0 48 C152 65 252 5 420 18 C540 23 622 79 780 94 C961 112 1072 72 1191 72 C1298 71 1365 82 1440 102 V130 H0 Z" />
          </svg>
        </section>

        <div className={styles.journal}>
          <div className={styles.wash} data-evening-wash="" aria-hidden="true" />
          <section className={`${styles.container} ${styles.path}`} data-living-path="" aria-label="The Living Path">
            <p className={styles.pathNote}>An editorial guide to Palakkad. Ask the owner about arrangements for your stay.</p>
            <svg className={styles.trail} data-path-svg="" aria-hidden="true" focusable="false">
              <defs>
                <clipPath id="experiences-trail-clearance">
                  <path data-trail-clearance="" clipRule="evenodd" />
                </clipPath>
              </defs>
              <g clipPath="url(#experiences-trail-clearance)">
                <g className={styles.trailBase}>{segments.map(({ id }) => <path key={id} data-path-base="" />)}</g>
                <g className={styles.trailActive}>{segments.map(({ id }) => <path key={id} data-path-active="" strokeDasharray="1 4" />)}</g>
                {segments.map(({ id }) => (
                  <g key={id} data-path-marker="">
                    <circle r="5.4" fill="var(--ivory)" stroke="var(--forest)" strokeWidth="1" />
                    <circle r="2.45" fill="var(--forest)" />
                  </g>
                ))}
              </g>
            </svg>

            {livingPath.map(({ id, title, description, photos, shape }, index) => (
              <article key={id} className={styles.chapter} data-experience-chapter={id} aria-labelledby={`experience-${id}-title`}>
                <OrganicExperiencePhoto id={id} shape={shape} photos={photos} />
                <div className={styles.chapterCopy} data-chapter-copy="">
                  <p className={styles.chapterNumber} data-experience-number="">{String(index + 1).padStart(2, "0")}</p>
                  <div data-path-heading-motion="">
                    {id === "morning" || id === "craft" ? (
                      <CurtainText id={`experience-${id}-title`} className={styles.chapterTitle} lines={[title]} />
                    ) : <h2 id={`experience-${id}-title`} className={styles.chapterTitle}>{title}</h2>}
                  </div>
                  <p className={styles.chapterLede} data-experience-lede="">{description}</p>
                  {id === "palakkad" && (
                    <Link href="/explore" className={styles.chapterLink}>Open the local guide <ArrowUpRight size={15} aria-hidden="true" /></Link>
                  )}
                </div>
              </article>
            ))}
          </section>

          <section className={`${styles.container} ${styles.invitation}`} data-experience-invitation="" aria-labelledby="experience-invitation-title">
            <div className={styles.invitationPhoto} data-invitation-photo="">
              <Image src={pathInvitation.src} alt={pathInvitation.alt} fill
                sizes="(max-width: 680px) 92vw, 95vw" style={{ objectPosition: pathInvitation.position }} />
            </div>
            <div className={styles.invitationShade} aria-hidden="true" />
            <p className={styles.invitationCredit}>Illustrative imagery</p>
            <div className={styles.invitationCopy}>
              <CurtainText id="experience-invitation-title" className={styles.invitationTitle} lines={["Experience it yourself."]} />
              <Link href="/booking">Book Your Stay <ArrowUpRight size={16} aria-hidden="true" /></Link>
            </div>
          </section>
        </div>
      </ExperienceMotion>
      <StayFooter year={new Date().getFullYear()} />
    </div>
  );
}
