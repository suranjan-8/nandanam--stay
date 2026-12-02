"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { JourneyFrame } from "./journey-frame";
import styles from "./journey.module.css";

const stays = [
  {
    id: "groundRoom", label: "Ground floor", description: "Three bedrooms on the ground floor.",
    photographer: "Moody Moon", source: "https://unsplash.com/photos/a-beautifully-decorated-bedroom-with-a-cozy-bed-_SBVBfBaPyk",
  },
  {
    id: "firstRoom", label: "First floor", description: "Two bedrooms on the first floor.",
    photographer: "Antony Hyson Seltran", source: "https://unsplash.com/photos/a-bedroom-with-a-large-window-AY3PkgAtdAc",
  },
  {
    id: "residence", label: "Entire residence", description: "All five bedrooms and the shared spaces for your group.",
    photographer: "Sankarkeloth", source: "https://commons.wikimedia.org/wiki/File:Varanda_nalukettu.jpg",
    license: "https://creativecommons.org/licenses/by-sa/4.0/",
  },
] as const;

export function JourneyStays() {
  const [index, setIndex] = useState(0);
  const stay = stays[index];
  return (
    <div className={styles.stayLayout}>
      <fieldset className={styles.stayChoices}>
        <legend>Choose accommodation</legend>
        {stays.map((option, number) => (
          <label key={option.id}>
            <input type="radio" name="journey-stay" checked={index === number} onChange={() => setIndex(number)} />
            <span>{option.label}</span>
          </label>
        ))}
      </fieldset>
      <div className={styles.stayFrame} data-journey-reveal>
        {stays.map((option, number) => (
          <div key={option.id} hidden={index !== number}>
            <JourneyFrame id={option.id} />
          </div>
        ))}
        <p className={styles.stayPhotoCredit}>
          <span>Illustrative photography</span>
          <a href={stay.source}>{stay.photographer}</a>
          {"license" in stay && <span><a href={stay.license}>CC BY-SA 4.0</a> · cropped</span>}
        </p>
      </div>
      <div className={styles.stayDetails} aria-live="polite">
        <p className={styles.label}>0{index + 1} / Accommodation</p>
        <h3>{stay.label}</h3>
        <p>{stay.description}</p>
        <Link className={styles.textLink} href={index === 2 ? "/rooms#entire-residence" : "/rooms"} prefetch={false}>Explore rooms <ArrowUpRight size={15} aria-hidden="true" /></Link>
      </div>
    </div>
  );
}
