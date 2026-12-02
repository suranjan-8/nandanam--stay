import { Image as ImageIcon } from "lucide-react";
import Image from "next/image";
import type { CSSProperties } from "react";
import { journeyFrames, type JourneyFrame, type JourneyFrameId } from "./journey-frames";
import styles from "./journey.module.css";

export function JourneyFrame({ id, className = "" }: { id: JourneyFrameId; className?: string }) {
  const frame: JourneyFrame = journeyFrames[id];
  return (
    <div className={ [styles.media, className].join(" ") } data-journey-frame={id}
      data-botanical={frame.kind === "botanical" ? "" : undefined}
      style={{ "--frame-ratio": frame.width + "/" + frame.height } as CSSProperties}
      aria-hidden={frame.showIllustrativeCredit ? undefined : true}>
      <div className={styles.mediaSurface} data-journey-surface>
        {frame.source ? frame.kind === "botanical" ?
          <video muted loop playsInline preload="none" poster={frame.poster}
            data-journey-footage={frame.source} disablePictureInPicture /> :
          <Image src={frame.source} alt="" fill sizes={frame.sizes ?? "(max-width: 900px) 100vw, 75vw"}
            data-photo-provenance={frame.provenance} style={{ objectPosition: frame.objectPosition }} /> :
          <ImageIcon className={styles.mediaIcon} strokeWidth={1.35} />}
      </div>
      {frame.showIllustrativeCredit && <span className={styles.framePhotoCredit}>Illustrative photo</span>}
    </div>
  );
}
