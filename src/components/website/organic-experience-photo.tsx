import Image from "next/image";
import type { ExperiencePhoto } from "@/data/property/experiences";
import styles from "./experiences-page.module.css";

export function OrganicExperiencePhoto({ id, shape, photos }: {
  id: string;
  shape: string;
  photos: readonly ExperiencePhoto[];
}) {
  const sequence = photos.length > 1;
  return (
    <figure className={styles.figure} data-path-figure="">
      <svg className={styles.definitions} width="0" height="0" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id={`experience-photo-${id}`} clipPathUnits="objectBoundingBox">
            <path d={shape} />
          </clipPath>
        </defs>
      </svg>
      <div className={styles.photoMask} data-photo-mask="" style={{ clipPath: `url(#experience-photo-${id})` }}>
        <div
          className={styles.photoViewport}
          data-photo-viewport=""
          data-sequence={sequence || undefined}
          tabIndex={sequence ? 0 : undefined}
          role={sequence ? "region" : undefined}
          aria-label={sequence ? "Palakkad photographs. Scroll horizontally to browse." : undefined}
        >
          <div className={styles.photoTrack} data-photo-track="">
            {photos.map((photo) => (
              <div key={photo.src} className={styles.photoLayer} data-photo-layer="">
                <Image src={photo.src} alt={photo.alt} fill
                  sizes="(max-width: 680px) 88vw, (max-width: 1024px) 28vw, 25vw"
                  style={{ objectPosition: photo.position }} draggable={false} />
              </div>
            ))}
          </div>
        </div>
      </div>
      <figcaption>Illustrative imagery</figcaption>
    </figure>
  );
}
