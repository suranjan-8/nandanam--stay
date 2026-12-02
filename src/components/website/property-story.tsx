"use client";

import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap } from "@/components/motion/gsap";
import { CurtainText } from "@/components/motion/curtain-text";
import { property } from "@/data/property";
import styles from "./property-story.module.css";

const photographs = [
  {
    caption: "The quiet between spaces",
    src: "/images/illustrative/story/courtyard-doorway.webp",
    alt: "Open carved timber doors frame a sunlit tropical courtyard and a tiled verandah",
    sizes: "(max-width: 639px) 100vw, (max-width: 1500px) 48vw, 740px",
  },
  {
    caption: "Architectural details",
    src: "/images/illustrative/story/verandah-timber.webp",
    alt: "Sunlight catches the carved bases of timber pillars on a shaded verandah",
    sizes: "(max-width: 639px) 85vw, (max-width: 1500px) 43vw, 660px",
  },
];

const statistics = [
  { value: property.bedrooms, label: "Bedrooms" },
  { value: 2, label: "Floors" },
  { value: 1, label: "Private Residence" },
];

export function PropertyStory() {
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    const story = section.current;
    if (!story) return;

    const motion = gsap.matchMedia(story);
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      const statisticsRow = story.querySelector("dl");

      story.querySelectorAll("[data-story-photo]").forEach((photo) => {
        gsap.from(photo, {
          clipPath: "inset(0 0 23% 0)",
          opacity: 0.72,
          duration: 1.05,
          ease: "power3.out",
          scrollTrigger: { trigger: photo, start: "top 89%", once: true },
        });

        gsap.fromTo(photo.querySelector("[data-story-parallax]"),
          { yPercent: -2.5 },
          {
            yPercent: 2.5,
            ease: "none",
            scrollTrigger: { trigger: photo, start: "top bottom", end: "bottom top", scrub: 0.65 },
          },
        );
      });

      gsap.from(story.querySelectorAll("[data-story-stat]"), {
        opacity: 0,
        y: 16,
        duration: 0.66,
        stagger: 0.11,
        ease: "power2.out",
        scrollTrigger: { trigger: statisticsRow, start: "top 94%", once: true },
      });
    });

    return () => motion.revert();
  }, []);

  return (
    <section id="property-story" ref={section} aria-labelledby="property-story-title" className={styles.story}>
      <div className={styles.container}>
        <div className={styles.kicker}>
          <p>01 / A Sense of Place</p>
          <span aria-hidden="true" />
          <p>Est. in Kerala</p>
        </div>

        <div className={styles.introduction}>
          <CurtainText
            id="property-story-title"
            className={styles.heading}
            lines={["More than a stay.", { text: "A way of being.", italic: true }]}
          />
          <div className={styles.copy}>
            <p>In Palakkad, Nandanam offers a more personal way to experience Kerala — a private family residence with spaces to rest, gather and reconnect.</p>
            <Link href="/residence" className={styles.link}>
              <span>Discover our residence</span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className={styles.gallery} role="group" aria-label="Architectural imagery" aria-describedby="property-story-imagery">
          {photographs.map(({ caption, src, alt, sizes }, index) => (
            <figure className={styles.figure} key={src}>
              <div className={styles.photograph} data-story-photo>
                <div className={styles.image} data-story-parallax>
                  <Image src={src} alt={alt} fill sizes={sizes} />
                </div>
              </div>
              <figcaption className={styles.caption}>
                <span>0{index + 1}</span> <span>—</span> {caption}
              </figcaption>
            </figure>
          ))}
          <p id="property-story-imagery" className={styles.disclosure}>Illustrative imagery</p>
        </div>

        <dl className={styles.statistics} aria-label="Property statistics">
          {statistics.map(({ value, label }) => (
            <div className={styles.stat} data-story-stat key={label}>
              <dt>{label}</dt>
              <dd>{String(value).padStart(2, "0")}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
